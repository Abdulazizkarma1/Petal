import test from "node:test";
import assert from "node:assert/strict";
import { dueInfo, validDate, localDay } from "../lib/dates.ts";
test("validate the actual day, not just the input pattern", () => {
  assert.equal(validDate("2028-02-29"), true);
  for (const value of [
    "2026-02-29",
    "0000-01-01",
    "2026-04-31",
    123,
    undefined,
    "12/12/12",
  ])
    assert.equal(validDate(value), false);
});
test("calendar days roll over in the local time zone", () => {
  const e = new Date(2026, 11, 31, 23, 59);
  assert.equal(localDay(e), "2026-12-31");
  assert.equal(dueInfo("2027-01-01", e).label, "Tomorrow");
  assert.equal(dueInfo("2026-12-31", e).label, "Today");
  assert.equal(dueInfo("2026-12-30", e).late, true);
});
