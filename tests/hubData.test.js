import { test } from "node:test";
import assert from "node:assert/strict";
import { priceSeries, forecastDays, rupees } from "../src/utils/hubData.js";

test("market charts use calendar order even when the feed is mixed", () => {
  const series = priceSeries({ "Mar 16": 2600, "Mar 11": 2555, "Mar 20": "2575", "Mar 19": 2585 });
  assert.deepEqual(series.map(item => item.date), ["Mar 11", "Mar 16", "Mar 19", "Mar 20"]);
  assert.equal(rupees(series.at(-1).value), "₹2,575");
  assert.equal(series.at(-1).value - series.at(-2).value, -10);
});

test("skip gaps in the local market file without treating them as free produce", () => {
  assert.deepEqual(priceSeries({ "Mar 11": null, "Mar 15": "unknown" }), []);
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
