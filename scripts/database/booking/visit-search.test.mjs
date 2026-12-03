import assert from "node:assert/strict";
import test from "node:test";
import { instant } from "./time.mjs";
import { VisitBookings } from "./visits.mjs";

const date = "2026-12-03";
const offer = "2026-12-03T18:00:00Z";
const finish = Date.parse("2026-12-03T18:45:00Z");
const first = { service_id: "haircut", professional_id: "oussama" };
const second = { service_id: "beard", professional_id: "jad" };
const segments = [first, second];
const services = [30, 15].map((duration_minutes, index) => ({
  ...segments[index],
  duration_minutes,
  buffer_before: 0,
  buffer_after: 0,
}));

test("a whole-minute start from Dart uses the same instant as a canonical slot", () => {
  assert.equal(instant(offer), Date.parse(offer));
  assert.equal(instant("2026-12-03T18:00:00.000Z"), Date.parse(offer));
  assert.throws(() => instant("2026-12-03T18:00:00.001Z"), { message: "INVALID_TIME" });
  assert.throws(() => instant("2026-12-03T18:00:01Z"), { message: "INVALID_TIME" });
  assert.throws(() => instant("2026-12-03T18:00:01.000Z"), { message: "INVALID_TIME" });
});

test("a date search finds the first eligible evening visit within the query deadline", async (t) => {
  let elapsed = 0;
  let lookups = 0;
  t.mock.method(performance, "now", () => elapsed);
  const c = {
    async query(sql, args) {
      if (sql.includes("SELECT service_id,duration_minutes")) return { rows: services };
      if (sql.includes("FROM unnest($1::date[])")) {
        assert.deepEqual(args, [[date]]);
        return {
          rows: [
            {
              start: new Date("2026-12-02T22:00:00Z"),
              finish: new Date("2026-12-03T22:00:00Z"),
            },
          ],
        };
      }
      if (sql.includes("AS candidate(start_at)")) {
        const [workspace, location, service, professional, starts, before, durationAndAfter] = args;
        assert.deepEqual(
          [workspace, location, service, professional, before, durationAndAfter],
          ["workspace", "location", first.service_id, first.professional_id, 0, 30 * 60_000],
        );
        elapsed += 211;
        return {
          rows: starts
            .map((start) => new Date(start))
            .filter(
              (start) =>
                +start - before >= Date.parse(offer) && +start + durationAndAfter <= finish,
            )
            .map((start_at) => ({ start_at })),
        };
      }
      assert.match(sql, /^(SAVEPOINT|SET LOCAL|ROLLBACK TO SAVEPOINT|RELEASE SAVEPOINT)/);
      return { rows: [] };
    },
  };
  const booking = new VisitBookings(
    {
      run(_user, w, l, fn) {
        return fn({ c, w, l, actor: "customer", now: Date.parse("2026-12-02T22:43:32Z") });
      },
      async periods() {
        return [[Date.parse("2026-12-03T07:00:00Z"), Date.parse("2026-12-03T19:00:00Z")]];
      },
      async availableProfessionals(_x, service, professional, from, to) {
        lookups += 1;
        // Use the low end of previously measured hosted Booking SQL latency.
        elapsed += 211;
        return from >= Date.parse(offer) &&
          to <= finish &&
          segments.some(
            (item) => item.service_id === service && item.professional_id === professional,
          )
          ? [professional]
          : [];
      },
    },
    (status, code) => assert.fail(`Unexpected ${status} ${code}`),
  );

  const exact = await booking.availability("customer", "workspace", "location", {
    segments,
    start: "2026-12-03T18:00:00.000Z",
  });
  assert.equal(exact.available, true);
  elapsed = 0;
  lookups = 0;

  const result = await booking.availability(
    "customer",
    "workspace",
    "location",
    { segments, search: { date } },
    true,
  );
  assert.deepEqual(result.items, [{ start: offer, segments: exact.segments }]);
  assert.equal(result.search.exhausted, false);
  assert.equal(lookups, 2);
});
