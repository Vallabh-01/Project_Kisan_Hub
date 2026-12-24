import { test } from "node:test";
import assert from "node:assert/strict";
import { createMandiHandler, groupReports } from "../server/mandi.js";

const now = Date.parse("2026-12-23T19:00:00Z"); // 24 December in India
const report = {
  state: "Maharashtra", district: "Pune", market: "APMC Pune",
  commodity: "Tomato", variety: "Local", grade: "Local",
  arrival_date: "2026-12-23", min_price: 600, modal_price: "1200", max_price: 1800,
};
const directory = [{ district: "Pune", market: "APMC Pune" }];
const success = data => ({ ok: true, json: async () => ({ success: true, data }) });

async function run(handler, query = { district: "Pune" }) {
  const response = {
    code: 200, set() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
  await handler({ query }, response);
  return response;
}

test("group by exact market, crop, variety and grade, keeping dated modal observations", () => {
  const rows = groupReports([
    report, report, { ...report, arrival_date: "2026-12-22", modal_price: 1300 },
    { ...report, market: "APMC Pune North" }, { ...report, district: "Nashik" },
    { ...report, state: "Gujarat" }, { ...report, grade: "FAQ" },
    { ...report, variety: "Hybrid" }, { ...report, commodity: "Onion" },
  ], "Pune", "apmc pune", now);
  assert.equal(rows.length, 4);
  assert.deepEqual(rows[0].series, [
    { date: "2026-12-22", value: 1300, min: 600, max: 1800 },
    { date: "2026-12-23", value: 1200, min: 600, max: 1800 },
  ]);
});

test("discard future, malformed and impossible prices and dates using the Indian calendar", () => {
  const rows = groupReports([
    null, ...[null, "unknown", 0, -3, 200, 5000].map(modal_price => ({ ...report, modal_price })),
    ...["2026-11-31", "2026-12-25", "2026-10-24", "bad"].map(arrival_date => ({ ...report, arrival_date })),
    { ...report, min_price: null, arrival_date: "2026-12-24" },
  ], "Pune", "", now);
  assert.deepEqual(rows[0].series, [{ date: "2026-12-24", min: null, max: 1800, value: 1200 }]);
});

test("resolve renamed districts and query a local mandi when the statewide sample misses a district", async () => {
  const market = "APMC Ahilyanagar";
  const local = { ...report, district: "Ahilyanagar", market };
  const handler = createMandiHandler({ now: () => now, request: async url => {
    const { pathname, searchParams } = new URL(url);
    assert.equal(searchParams.get("state"), "Maharashtra");
    if (pathname === "/v1/markets") return success([...directory, local]);
    return success(searchParams.get("market") === market ? [local, report] : [report]);
  } });
  const { body } = await run(handler, { district: "Ahmednagar" });
  assert.deepEqual(body.markets, [market]);
  assert.deepEqual(body.rows.map(row => row.market), [market]);
});

test("reject unknown districts and cross-district or unlisted markets before forwarding user input", async () => {
  const calls = [];
  const handler = createMandiHandler({ now: () => now, request: async url => {
    calls.push(url);
    return success(url.includes("/markets") ? directory : [report]);
  } });
  for (const district of ["Mumbai/Pune", ["Pune"], "", undefined]) {
    assert.equal((await run(handler, { district })).code, 400);
  }
  assert.equal(calls.length, 0);
  for (const market of ["APMC Nashik", "Pune&commodity=Tomato", ["APMC Pune"]]) {
    assert.equal((await run(handler, { district: "Pune", market })).code, 400);
  }
  assert.equal(calls.length, 2);
  assert.ok(calls.every(url => !url.includes("market=")));
});

test("deduplicate concurrent upstream calls, then serve only the selected market from cache", async () => {
  let calls = 0;
  const handler = createMandiHandler({ now: () => now, request: async url => {
    calls++;
    return success(url.includes("/markets") ? directory : [report, { ...report, market: "APMC Pune North" }]);
  } });
  const results = await Promise.all([run(handler), run(handler), run(handler)]);
  assert.ok(results.every(r => r.body.rows.length === 2));
  const result = await run(handler, { district: "Pune", market: "APMC Pune" });
  assert.deepEqual(result.body.rows.map(row => row.market), ["APMC Pune"]);
  assert.equal(calls, 3);
});

test("withhold old prices and distinguish no data from an upstream failure", async () => {
  const handler = createMandiHandler({ now: () => now,
    request: async () => success([{ ...report, arrival_date: "2026-12-10" }]) });
  const { body } = await run(handler);
  assert.equal(body.latest, "2026-12-10");
  assert.deepEqual(body.rows, []);
  assert.deepEqual((await run(handler, { district: "Sindhudurg" })).body.rows, []);
  const broken = createMandiHandler({ request: async () => success(null) });
  assert.equal((await run(broken)).code, 503);
});

test("flag a partial district sample when market lookup fails", async () => {
  const handler = createMandiHandler({ now: () => now, request: async url =>
    url.includes("market=") ? { ok: false, status: 502 } : success([report]) });
  const { body } = await run(handler);
  assert.equal(body.partial, true);
  assert.equal(body.rows.length, 1);
  assert.equal((await run(handler, { district: "Pune", market: "APMC Pune" })).code, 503);
});

test("respect rate limits, label saved data and stop serving it after a day", async () => {
  let clock = now;
  let calls = 0;
  const handler = createMandiHandler({ now: () => clock, request: async () => {
    calls++;
    return clock === now ? success([report]) : { ok: false, status: 429 };
  } });
  const initial = await run(handler);
  assert.equal(initial.body.cached, false);
  clock += 16 * 60000;
  const fallback = await run(handler);
  assert.equal(fallback.body.cached, true);
  assert.equal(fallback.body.checkedAt, initial.body.checkedAt);
  await run(handler);
  assert.equal(calls, 4);
  clock += 86400000;
  assert.equal((await run(handler)).code, 503);
});
