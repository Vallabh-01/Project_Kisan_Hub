import { test } from "node:test";
import assert from "node:assert/strict";
import { forecastDays, rupees } from "../src/utils/hubData.js";

test("prices use Indian digit grouping", () => {
  assert.equal(rupees(125750), "₹1,25,750");
});

test("forecast buckets start at midnight in India and use the condition nearest noon", () => {
  const point = (iso, temp, main) => ({
    dt: Date.parse(iso) / 1000, main: { temp }, weather: [{ main }],
  });
  const days = forecastDays([
    point("2026-12-24T18:00Z", 18, "Rain"),
    point("2026-12-24T21:00Z", 19, "Clouds"),
    point("2026-12-25T06:00Z", 27, "Clear"),
    point("2026-12-25T09:00Z", 29, "Clouds"),
    point("2026-12-25T21:00Z", 22, "Rain"),
  ], Date.parse("2026-12-24T17:00Z"));
  assert.equal(days.length, 2);
  assert.equal(days[0].date, "Fri");
  assert.equal(days[0].condition.main, "Clear");
  assert.deepEqual([days[0].low, days[0].high], [19, 29]);
});
