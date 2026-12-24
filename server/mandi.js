import { districts } from "../shared/districts.js";

const state = "Maharashtra";
const aliases = {
  Ahmednagar: ["Ahilyanagar"],
  Amravati: ["Amarawati"],
  Aurangabad: ["Chattrapati Sambhajinagar", "Chhatrapati Sambhajinagar"],
  Gondia: ["Gondiya"],
  Osmanabad: ["Dharashiv"],
};
const clean = value => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
const key = value => clean(value).toLowerCase();
const names = new Map(districts.flatMap(name =>
  [name, ...(aliases[name] || [])].map(alias => [key(alias), name])
));
const day = 86400000;
const indianDay = now => new Date(now + 5.5 * 3600000).toISOString().slice(0, 10);

function positive(value) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

// The provider matches markets by substring and ignores district filters.
// Match all identities here before taking dates or calculating changes.
export function groupReports(records, district, market, now) {
  const groups = new Map();
  const today = indianDay(now);
  const oldest = indianDay(now - 30 * day);
  for (const item of records) {
    if (key(item?.state) !== key(state) || names.get(key(item.district)) !== district) continue;
    const mandi = clean(item.market);
    const crop = clean(item.commodity);
    const variety = clean(item.variety);
    const grade = clean(item.grade);
    if (!mandi || !crop || (market && key(mandi) !== key(market))) continue;

    const date = item.arrival_date;
    const value = positive(item.modal_price);
    if (!value || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)
        || date < oldest || date > today || !Number.isFinite(Date.parse(date))
        || new Date(date).toISOString().slice(0, 10) !== date) continue;
    const min = positive(item.min_price);
    const max = positive(item.max_price);
    if ((min && min > value) || (max && max < value)) continue;

    const id = JSON.stringify([mandi, crop, variety, grade].map(key));
    if (!groups.has(id)) groups.set(id, { id, market: mandi, crop, variety, grade, reports: new Map() });
    const reports = groups.get(id).reports;
    reports.set(date, { date, value, min, max });
  }
  return [...groups.values()].map(({ reports, ...row }) => {
    const series = [...reports.values()].sort((a, b) => a.date.localeCompare(b.date));
    return { ...row, series, latest: series.at(-1).date };
  }).sort((a, b) => b.latest.localeCompare(a.latest) || b.series.length - a.series.length
    || a.crop.localeCompare(b.crop) || a.market.localeCompare(b.market));
}

// One cache per Express process. Share concurrent misses, protect the free
// upstream quota, and keep only a bounded amount of recent data for outages.
function createReader(request, now) {
  const cache = new Map();
  const pending = new Map();
  let pausedUntil = 0;
  let calls = [];
  return async function read(path, market = "") {
    const url = new URL("https://mandi-api.onrender.com/v1/" + path);
    url.searchParams.set("state", state);
    if (market) url.searchParams.set("market", market);
    const id = url.href;
    const cached = cache.get(id);
    const age = cached ? now() - cached.at : Infinity;
    if (age < (path === "markets" ? 6 * 3600000 : 15 * 60000)) return cached;
    if (pending.has(id)) return pending.get(id);

    async function load() {
      try {
        calls = calls.filter(time => time > now() - 15 * 60000);
        if (now() < pausedUntil || calls.length >= 90) throw new Error("Quota cooling down");
        calls.push(now());
        const response = await request(id, { signal: AbortSignal.timeout(30000) });
        if (response.status === 429) pausedUntil = now() + 15 * 60000;
        if (!response.ok) throw new Error("Price provider unavailable");
        const body = await response.json();
        if (body?.success !== true || !Array.isArray(body.data)) throw new Error("Invalid price feed");
        const entry = { records: body.data, at: now(), stale: false };
        cache.delete(id);
        if (cache.size >= 128) cache.delete(cache.keys().next().value);
        cache.set(id, entry);
        return entry;
      } catch (error) {
        if (age <= day) return { ...cached, stale: true };
        throw error;
      }
    }
    const task = load().finally(() => pending.delete(id));
    pending.set(id, task);
    return task;
  };
}

export function createMandiHandler({ request = fetch, now = Date.now } = {}) {
  const read = createReader(request, now);
  return async function mandi(req, res) {
    const district = names.get(key(req.query.district));
    const requested = req.query.market;
    if (!district || (requested !== undefined && (!clean(requested) || requested.length > 200))) {
      return res.status(400).json({ error: "Choose a valid Maharashtra district and mandi." });
    }

    try {
      const [directory, snapshot] = await Promise.all([
        read("markets").catch(() => null),
        read("prices").catch(() => null),
      ]);
      if (!directory && !snapshot) throw new Error("No feed");

      const markets = new Map();
      for (const entry of directory?.records || []) {
        if (names.get(key(entry?.district)) === district && clean(entry.market)) {
          markets.set(key(entry.market), clean(entry.market));
        }
      }
      const statewide = snapshot?.records || [];
      const sample = groupReports(statewide, district, "", now());
      const counts = new Map();
      for (const row of sample) {
        markets.set(key(row.market), row.market);
        counts.set(row.market, (counts.get(row.market) || 0) + 1);
      }

      const options = [...markets.values()].sort((a, b) => a.localeCompare(b));
      if (requested && !markets.has(key(requested))) {
        if (!directory) throw new Error("Market directory unavailable");
        return res.status(400).json({ error: "Mandi not found in this district." });
      }

      // Expand one active local mandi. The state feed is only a 200-row sample.
      const primary = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a))[0]
        || [district, ...(aliases[district] || [])].map(d => markets.get(key("APMC " + d))).find(Boolean)
        || options.find(name => name.startsWith("APMC ")) || options[0];
      const focus = requested ? markets.get(key(requested)) : primary;
      const detail = focus ? await read("prices", focus).catch(() => null) : null;
      if ((!detail && !snapshot) || (requested && !detail) || (!detail && focus && !sample.length)) {
        throw new Error("Market feed unavailable");
      }

      const records = [...(requested ? [] : statewide), ...(detail?.records || [])];
      const rows = groupReports(records, district, requested, now());
      const sources = [!requested && snapshot, detail].filter(Boolean);
      const cutoff = indianDay(now() - 7 * day);
      res.set("Cache-Control", "no-store");
      res.json({
        district, markets: options,
        checkedAt: new Date(Math.min(...sources.map(source => source.at))).toISOString(),
        cached: sources.some(source => source.stale),
        partial: !directory || directory.stale || (!requested && !snapshot) || Boolean(focus && !detail),
        latest: rows[0]?.latest || null,
        rows: rows.filter(row => row.latest >= cutoff),
      });
    } catch {
      res.status(503).json({ error: "Mandi reports are temporarily unavailable." });
    }
  };
}
