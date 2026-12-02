import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const DAY = 86400000;
const HALF_HOUR = 1800000;
const TIME_BUDGET_MS = 4000;
const MAX_FUTURE = 180 * DAY;
const CURSOR_LIFETIME = 15 * 60000;
const dateFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Beirut",
  dateStyle: "short",
});
const localDate = (time) => dateFormatter.format(new Date(time));
const shiftDate = (date, days) =>
  new Date(Date.parse(date + "T00:00:00Z") + days * DAY).toISOString().slice(0, 10);

export class VisitSearchLimit extends Error {
  constructor(scope) {
    super("AVAILABILITY_SEARCH_INCOMPLETE");
    this.scope = scope;
  }
}

export function searchBudget(
  scope = "candidate",
  { steps = 4096, queries = 128, deadline = performance.now() + TIME_BUDGET_MS, parent } = {},
) {
  const remaining = { step: steps, query: queries };
  return (kind) => {
    if (performance.now() >= deadline) throw new VisitSearchLimit("request");
    if (kind === "time") return;
    if (remaining[kind] <= 0) throw new VisitSearchLimit(scope);
    parent?.(kind);
    remaining[kind]--;
  };
}

export class VisitSlotSearch {
  #key = randomBytes(32);

  constructor(core, fail) {
    this.core = core;
    this.fail = fail;
  }

  #sign(payload, scope) {
    return createHmac("sha256", this.#key)
      .update(JSON.stringify([payload, scope]))
      .digest();
  }

  #encode(page, scope) {
    const payload = Buffer.from(JSON.stringify(page)).toString("base64url");
    return payload + "." + this.#sign(payload, scope).toString("base64url");
  }

  #decode(cursor, scope, now) {
    const [payload, signature] = cursor.split(".");
    const supplied = Buffer.from(signature ?? "", "base64url");
    const expected = this.#sign(payload, scope);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected))
      this.fail(422, "INVALID_SEARCH_CONTINUATION");
    const page = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (page.expires <= now) this.fail(422, "INVALID_SEARCH_CONTINUATION");
    return page;
  }

  async slots(x, search, request, { savedStart, first, professional }, findSlot) {
    const scope = [x.w, x.l, x.actor, request];
    const today = localDate(x.now);
    const horizon = x.now + MAX_FUTURE;
    const maxDate = localDate(horizon);
    const dates = [];
    let page = null;
    let exhausted = false;
    let stop = x.now + 7 * DAY;
    if (search) {
      if (search.cursor) {
        page = this.#decode(search.cursor, scope, x.now);
      } else {
        const date = search.date ?? today;
        if (
          date < today ||
          date > maxDate ||
          !Number.isFinite(Date.parse(date + "T00:00:00Z")) ||
          shiftDate(date, 0) !== date
        )
          this.fail(422, "INVALID_SEARCH_DATE");
        page = {
          date,
          last: [shiftDate(date, 6), maxDate].sort()[0],
          expires: x.now + CURSOR_LIFETIME,
          exhausted: false,
        };
      }
      dates.push(page.date);
      stop = horizon + 1;
      exhausted = page.exhausted;
    } else {
      for (let date = today; date <= localDate(stop); date = shiftDate(date, 1)) dates.push(date);
      if (savedStart > x.now && savedStart <= horizon && !dates.includes(localDate(savedStart)))
        dates.push(localDate(savedStart));
    }
    const items = [];
    const deadline = performance.now() + TIME_BUDGET_MS;
    await x.c.query("SAVEPOINT visit_slot_read");
    try {
      await x.c.query("SET LOCAL statement_timeout = '1s'");
      const capped = await this.#scan(
        x,
        { dates, stop, horizon, savedStart, deadline, first, professional },
        findSlot,
        items,
      );
      exhausted ||= capped;
    } catch (error) {
      if (error.code !== "57014" && !(error instanceof VisitSearchLimit)) throw error;
      exhausted = true;
    }
    // The scan is read-only. Recover a timed-out transaction and reset its SQL deadline.
    await x.c.query("ROLLBACK TO SAVEPOINT visit_slot_read");
    await x.c.query("RELEASE SAVEPOINT visit_slot_read");
    items.sort((a, b) => a.start.localeCompare(b.start));
    const continuation =
      page && page.date < page.last
        ? this.#encode({ ...page, date: shiftDate(page.date, 1), exhausted }, scope)
        : null;
    if (!page && exhausted && !items.length) this.fail(409, "AVAILABILITY_SEARCH_INCOMPLETE");
    return {
      contract_version: 2,
      items,
      timezone: "Asia/Beirut",
      ...(page || exhausted
        ? {
            search: {
              status: exhausted || continuation ? "incomplete" : "complete",
              continuation,
              exhausted,
            },
          }
        : {}),
    };
  }

  async #possibleStarts(x, first, professional, starts) {
    const { rows } = await x.c.query(
      `SELECT candidate.start_at FROM unnest($5::timestamptz[]) AS candidate(start_at)
       WHERE EXISTS (
         SELECT 1 FROM mawid_core.professional_intervals i
         JOIN mawid_core.eligibility e USING (workspace_id, location_id, professional_id)
         WHERE i.workspace_id=$1 AND i.location_id=$2 AND e.service_id=$3
           AND ($4::uuid IS NULL OR i.professional_id=$4)
           AND i.kind='availability'
           AND i.period @> tstzrange(
             candidate.start_at - $6::double precision * interval '1 millisecond',
             candidate.start_at + $7::double precision * interval '1 millisecond',
             '[)'
           )
       )`,
      [
        x.w,
        x.l,
        first.service_id,
        professional,
        starts.map((start) => new Date(start).toISOString()),
        Number(first.buffer_before_seconds) * 1000,
        first.duration + Number(first.buffer_after_seconds) * 1000,
      ],
    );
    return new Set(rows.map(({ start_at }) => +start_at));
  }

  async #scan(
    x,
    { dates, stop, horizon, savedStart, deadline, first, professional },
    findSlot,
    items,
  ) {
    const checkTime = () => {
      if (performance.now() >= deadline) throw new VisitSearchLimit("request");
    };
    const { rows: days } = await x.c.query(
      `SELECT (day::timestamp AT TIME ZONE 'Asia/Beirut') AS start,
              ((day+1)::timestamp AT TIME ZONE 'Asia/Beirut') AS finish
       FROM unnest($1::date[]) AS days(day) ORDER BY day`,
      [dates],
    );
    checkTime();
    const initial = +days[0].start - DAY;
    // Eight segments can each span a full day plus two full days of buffers.
    const periods = await this.core.periods(
      x,
      initial,
      Math.ceil((+days.at(-1).finish - initial) / DAY) + 25,
    );
    checkTime();
    const windows = days
      .map(({ start, finish }) => {
        const includesSaved =
          savedStart > x.now &&
          savedStart <= horizon &&
          savedStart >= +start &&
          savedStart < +finish;
        const starts = includesSaved ? [savedStart] : [];
        const upper = Math.min(+finish, stop);
        if (upper > x.now) {
          for (const [from, to] of periods) {
            if (from >= upper) break;
            for (
              let time = Math.ceil(Math.max(+start, from, x.now + 1) / HALF_HOUR) * HALF_HOUR;
              time < Math.min(to, upper);
              time += HALF_HOUR
            )
              if (time !== savedStart) starts.push(time);
          }
        }
        return {
          starts,
          includesSaved,
          budget: searchBudget("day", { steps: 4096, queries: 224, deadline }),
          capped: false,
        };
      })
      .sort((a, b) => Number(b.includesSaved) - Number(a.includesSaved));

    const starts = windows.flatMap((window) => window.starts);
    if (starts.length === 0) return false;
    // A visit can start only when the first service and its buffers fit inside
    // an eligible professional's availability. Batch this check before the
    // full chain search checks allocations, breaks and subsequent services.
    const possible = await this.#possibleStarts(x, first, professional, starts);
    checkTime();

    let exhausted = false;
    const rounds = Math.max(...windows.map((window) => window.starts.length));
    for (let index = 0; index < rounds; index++) {
      for (const window of windows) {
        const time = window.starts[index];
        if (window.capped || !possible.has(time)) continue;
        const budget = searchBudget("candidate", {
          steps: 192,
          queries: 32,
          deadline,
          parent: window.budget,
        });
        try {
          const item = await findSlot(time, periods, budget);
          if (item) items.push(item);
        } catch (error) {
          if (!(error instanceof VisitSearchLimit) || error.scope === "request") throw error;
          exhausted = true;
          if (error.scope === "day") window.capped = true;
        }
      }
    }
    checkTime();
    return exhausted;
  }
}
