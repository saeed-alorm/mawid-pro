import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { hostedConfig } from "./config.mjs";
import { prepareRehearsalConfig } from "./rehearsal-config.mjs";

const workspaceId = "10000000-0000-4000-8000-000000000001";
const locationId = "10000000-0000-4000-8000-000000000011";
const fixture = {
  workspaceId,
  locationId,
  startsAt: "2026-12-02T11:35:59.695Z",
  expiresAt: "2026-12-02T12:18:59.695Z",
  label: "Platinum staging rehearsal",
  subjects: [
    "10000000-0000-4000-8000-000000000101",
    "10000000-0000-4000-8000-000000000102",
    "10000000-0000-4000-8000-000000000103",
  ],
};
const serviceIds = [
  "10000000-0000-4000-8000-000000000051",
  "10000000-0000-4000-8000-000000000052",
];
const hostedEnv = {
  MAWID_HOSTED_MODE: "staging",
  PILOT_ACCESS: "disabled",
  STAGING_SUBJECTS: fixture.subjects.join(","),
  STAGING_AUTH_ISSUER: "https://fictional.supabase.co/auth/v1",
  MAWID_API_ORIGIN: "https://booking.example.invalid",
  MAWID_SESSION_POLICY:
    '{"maximumSessionMs":900000,"inactivityMs":900000,"maximumAccessSeconds":300}',
  MAWID_HOSTED_NOTIFICATIONS: "disabled",
  MAWID_HOSTED_PROBE_ONLY: "true",
  MAWID_HOSTED_DB_TRANSPORT: "hyperdrive",
  ...Object.fromEntries(
    ["ACTOR", "SESSION", "BOOKING"].map((name) => [
      `MAWID_STAGING_${name}_HYPERDRIVE`,
      { connectionString: `postgres://${name.toLowerCase()}:fictional@binding.invalid/postgres` },
    ]),
  ),
};

test("derives both staging inputs from the same approved scope", () => {
  const result = prepareRehearsalConfig(fixture);
  assert.deepEqual(JSON.parse(result.bookingVars.MAWID_HOSTED_REHEARSAL), {
    workspaceId,
    locationId,
    startsAt: "2026-12-02T11:36:00Z",
    expiresAt: "2026-12-02T12:18:59Z",
  });
  assert.deepEqual(JSON.parse(result.managementEnv.VITE_MAWID_MANAGEMENT_SCOPES), [
    { workspace_id: workspaceId, location_id: locationId, label: "Platinum staging rehearsal" },
  ]);
  const longestLabel = "a".repeat(80);
  const trimmed = prepareRehearsalConfig({ ...fixture, label: `  ${longestLabel}  ` });
  assert.equal(
    JSON.parse(trimmed.managementEnv.VITE_MAWID_MANAGEMENT_SCOPES)[0].label,
    longestLabel,
  );
});

test("rejects inputs that cannot form the approved window", () => {
  const invalidInputs = [
    ["impossible calendar date", { startsAt: "2026-02-30T11:00:00Z" }],
    ["UTC offset instead of Z", { startsAt: "2026-12-02T13:35:59.695+02:00" }],
    ["partial milliseconds", { expiresAt: "2026-12-02T12:18:59.69Z" }],
    [
      "no representable whole-second window",
      { startsAt: "2026-12-02T11:35:59.100Z", expiresAt: "2026-12-02T11:35:59.900Z" },
    ],
    ["duplicate subjects", { subjects: [fixture.subjects[0], ...fixture.subjects.slice(0, 2)] }],
    ["missing subjects", { subjects: undefined }],
    ["too few subjects", { subjects: fixture.subjects.slice(0, 2) }],
    [
      "subject is only coercible to a UUID",
      { subjects: [[fixture.subjects[0]], ...fixture.subjects.slice(1)] },
    ],
    ["invalid subject UUID", { subjects: ["invalid-subject", ...fixture.subjects.slice(1)] }],
    ["invalid workspace ID", { workspaceId: "wrong-workspace" }],
    ["invalid location ID", { locationId: "wrong-location" }],
    ["workspace ID is only serializable to a UUID", { workspaceId: { toJSON: () => workspaceId } }],
    ["blank label", { label: " \t " }],
    ["label exceeds 80 characters", { label: "a".repeat(81) }],
  ];
  for (const [name, change] of invalidInputs) {
    assert.throws(() => prepareRehearsalConfig({ ...fixture, ...change }), name);
  }

  const wholeSeconds = {
    ...fixture,
    startsAt: "2026-12-02T11:00:00Z",
    expiresAt: "2026-12-02T12:00:00Z",
  };
  const result = prepareRehearsalConfig(wholeSeconds);
  assert.deepEqual(JSON.parse(result.bookingVars.MAWID_HOSTED_REHEARSAL), {
    workspaceId,
    locationId,
    startsAt: "2026-12-02T11:00:00Z",
    expiresAt: "2026-12-02T12:00:00Z",
  });
  assert.throws(() =>
    prepareRehearsalConfig({ ...wholeSeconds, expiresAt: "2026-12-02T12:00:01Z" }),
  );
});

test("CLI emits only the two configured outputs", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "mawid-rehearsal-"));
  const filename = "private-window.json";
  const inputPath = join(directory, filename);
  writeFileSync(inputPath, JSON.stringify(fixture));
  t.after(() => {
    unlinkSync(inputPath);
    rmdirSync(directory);
  });
  const cli = fileURLToPath(new URL("./rehearsal-config.mjs", import.meta.url));
  const run = () =>
    spawnSync(process.execPath, [cli, filename], { cwd: directory, encoding: "utf8" });
  const { status, stdout, stderr } = run();
  assert.equal(status, 0, stderr);
  assert.equal(stderr, "");
  const result = JSON.parse(stdout);
  assert.deepEqual(Object.keys(result), ["bookingVars", "managementEnv"]);
  assert.deepEqual(Object.keys(result.bookingVars), ["MAWID_HOSTED_REHEARSAL"]);
  assert.deepEqual(Object.keys(result.managementEnv), ["VITE_MAWID_MANAGEMENT_SCOPES"]);
  for (const subject of fixture.subjects) assert.equal(stdout.includes(subject), false);
  for (const serialized of [
    result.bookingVars.MAWID_HOSTED_REHEARSAL,
    result.managementEnv.VITE_MAWID_MANAGEMENT_SCOPES,
  ]) {
    assert.equal(serialized, JSON.stringify(JSON.parse(serialized)));
  }

  writeFileSync(inputPath, JSON.stringify({ ...fixture, label: "a".repeat(81) }));
  const invalid = run();
  assert.ok(invalid.status > 0);
  assert.equal(invalid.stdout, "");
  assert.match(invalid.stderr, /^Invalid rehearsal configuration\.\r?\n$/);
});

test("carries the optional two-service catalog from the private window to hosted staging", () => {
  const { bookingVars, managementEnv } = prepareRehearsalConfig({ ...fixture, serviceIds });
  assert.deepEqual(JSON.parse(bookingVars.MAWID_HOSTED_REHEARSAL).serviceIds, serviceIds);
  assert.deepEqual(managementEnv, prepareRehearsalConfig(fixture).managementEnv);
  assert.deepEqual(hostedConfig({ ...hostedEnv, ...bookingVars }).rehearsal.visitCatalogScope, {
    workspaceId,
    locationId,
    serviceIds,
  });
  const unscoped = prepareRehearsalConfig(fixture).bookingVars;
  assert.equal(Object.hasOwn(JSON.parse(unscoped.MAWID_HOSTED_REHEARSAL), "serviceIds"), false);
  assert.equal(hostedConfig({ ...hostedEnv, ...unscoped }).rehearsal.visitCatalogScope, undefined);
});

test("rejects invalid catalog IDs when generating or parsing the rehearsal config", () => {
  const { bookingVars } = prepareRehearsalConfig(fixture);
  const guard = JSON.parse(bookingVars.MAWID_HOSTED_REHEARSAL);
  for (const invalidIds of [
    null,
    [],
    [serviceIds[0]],
    [serviceIds[0], serviceIds[0]],
    [serviceIds[0], "not-a-uuid"],
    [serviceIds[0], "10000000-0000-4000-8000-0000000000AA"],
    [serviceIds[0], [serviceIds[1]]],
    [...serviceIds, "10000000-0000-4000-8000-000000000053"],
    serviceIds.join(","),
  ]) {
    assert.throws(() => prepareRehearsalConfig({ ...fixture, serviceIds: invalidIds }));
    assert.throws(
      () =>
        hostedConfig({
          ...hostedEnv,
          MAWID_HOSTED_REHEARSAL: JSON.stringify({ ...guard, serviceIds: invalidIds }),
        }),
      /INVALID_BOOKING_REHEARSAL/,
    );
  }
});

test("allows the catalog scope only in the bounded Hyperdrive rehearsal mode", () => {
  const { bookingVars } = prepareRehearsalConfig(fixture);
  const guard = JSON.parse(bookingVars.MAWID_HOSTED_REHEARSAL);
  const env = {
    ...hostedEnv,
    MAWID_HOSTED_REHEARSAL: JSON.stringify({ ...guard, serviceIds }),
  };
  for (const change of [
    { MAWID_HOSTED_PROBE_ONLY: "false" },
    { MAWID_HOSTED_NOTIFICATIONS: "enabled" },
    { MAWID_HOSTED_DB_TRANSPORT: "direct" },
  ]) {
    assert.throws(() => hostedConfig({ ...env, ...change }), /INVALID_BOOKING_REHEARSAL/);
  }
});
