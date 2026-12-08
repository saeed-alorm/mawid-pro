import { readFileSync } from "node:fs";
import { bookingRehearsal, validRehearsalServiceIds } from "./rehearsal.mjs";

const utcPattern = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/;

function utcMilliseconds(value) {
  if (typeof value !== "string" || !utcPattern.test(value)) {
    throw new Error("Rehearsal times must be canonical UTC timestamps.");
  }
  const time = Date.parse(value);
  const expected = value.length === 20 ? value.replace("Z", ".000Z") : value;
  if (!Number.isFinite(time) || new Date(time).toISOString() !== expected) {
    throw new Error("Rehearsal times must be canonical UTC timestamps.");
  }
  return time;
}

function wholeSecond(seconds) {
  return new Date(seconds * 1000).toISOString().replace(".000Z", "Z");
}

export function prepareRehearsalConfig(input) {
  if (!input || typeof input !== "object") throw new Error("Expected a rehearsal configuration.");
  const { workspaceId, locationId, startsAt, expiresAt, label, subjects, serviceIds } = input;
  if (typeof workspaceId !== "string" || typeof locationId !== "string") {
    throw new Error("Expected rehearsal workspace and location IDs.");
  }
  const trimmedLabel = typeof label === "string" ? label.trim() : "";
  if (trimmedLabel.length < 1 || trimmedLabel.length > 80) {
    throw new Error("The rehearsal label must contain 1 to 80 characters.");
  }
  if (!Array.isArray(subjects) || [...subjects].some((subject) => typeof subject !== "string")) {
    throw new Error("Expected an array of rehearsal subject IDs.");
  }

  if (serviceIds !== undefined && !validRehearsalServiceIds(serviceIds)) {
    throw new Error("Expected two distinct rehearsal service IDs.");
  }

  const guard = JSON.stringify({
    workspaceId,
    locationId,
    startsAt: wholeSecond(Math.ceil(utcMilliseconds(startsAt) / 1000)),
    expiresAt: wholeSecond(Math.floor(utcMilliseconds(expiresAt) / 1000)),
    serviceIds,
  });
  bookingRehearsal(guard, {
    probeMode: "true",
    notificationMode: "disabled",
    transport: "hyperdrive",
    subjects,
  });
  return {
    bookingVars: { MAWID_HOSTED_REHEARSAL: guard },
    managementEnv: {
      VITE_MAWID_MANAGEMENT_SCOPES: JSON.stringify([
        { workspace_id: workspaceId, location_id: locationId, label: trimmedLabel },
      ]),
    },
  };
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 3) throw new Error("Expected one input file.");
    const input = JSON.parse(readFileSync(process.argv[2], "utf8"));
    console.log(JSON.stringify(prepareRehearsalConfig(input)));
  } catch {
    console.error("Invalid rehearsal configuration.");
    process.exitCode = 1;
  }
}
