import { useState } from "react";
import { FiTrendingUp, FiTrendingDown, FiMinus } from "react-icons/fi";
import { GiTomato, GiWheat, GiSprout, GiCottonFlower, GiGrapes, GiCorn } from "react-icons/gi";
import { LuSprout } from "react-icons/lu";
import { localDate, rupees } from "../utils/hubData";
import { useResource } from "../utils/useResource";
import { useLocationContext } from "../context/LocationContext";
import TrendChart from "./TrendChart";
import { Panel } from "./Panel";

const crops = { Tomato: GiTomato, Wheat: GiWheat, Cotton: GiCottonFlower, Grapes: GiGrapes, Maize: GiCorn };

function CropTip({ crop }) {
  const tips = useResource("/data/tips.json");
  const tip = tips.data?.[crop.toLowerCase().replaceAll(" ", "_")];
  return tip && <div className="crop-tip"><LuSprout /><div><b>{crop} tip</b><p>{tip}</p></div></div>;
}

const reportDate = date => localDate(new Date(date), { day: "numeric", month: "short", year: "numeric" });
const amount = value => value == null ? "—" : rupees(value);

function PriceTrend({ row }) {
  const { series, crop, market } = row;
  const previous = series.at(-2);
  const diff = previous && series.at(-1).value - previous.value;
  const Direction = diff > 0 ? FiTrendingUp : diff < 0 ? FiTrendingDown : FiMinus;
  return (
    <>
      <div className="trend-heading">
        <h3>{crop} · {market}</h3>
        {previous && <span className={`delta ${diff > 0 ? "up" : diff < 0 ? "down" : ""}`}>
          <Direction />{diff > 0 ? "+" : diff < 0 ? "−" : ""}{rupees(Math.abs(diff))} vs {reportDate(previous.date)}
        </span>}
      </div>
      {previous ? <TrendChart data={series.map(({ date, value }) => ({
        date: localDate(new Date(date), { day: "numeric", month: "short" }), value,
      }))} /> : <small>Only one report available for this selection. A trend needs two dates.</small>}
    </>
  );
}

function PriceList({ rows, compact }) {
  const [page, setPage] = useState(0);
  const [choice, setChoice] = useState(null);
  const size = compact ? 3 : 6;
  const lastPage = Math.ceil(rows.length / size) - 1;
  const current = Math.min(page, lastPage);
  const start = current * size;
  const visible = rows.slice(start, start + size);
  const selected = visible.find(row => row.id === choice) || visible[0];

  return (
    <>
      <div className="price-list">
        <div className="price-line price-labels">
          <span>Crop &amp; mandi</span><span>Min</span><span>Max</span><span>Modal</span>
        </div>
        {visible.map(row => {
          const Icon = crops[row.crop] || GiSprout;
          const { min, max, value, date } = row.series.at(-1);
          return (
            <button type="button" key={row.id} className="price-line crop-row"
              aria-pressed={row === selected} onClick={() => setChoice(row.id)}>
              <span className="crop-title">
                <span className="crop-glyph" data-crop={row.crop}><Icon /></span>
                <span><strong>{row.crop}</strong> <small>{row.variety}{row.grade && ` · Grade ${row.grade}`}</small>
                  <small>{row.market} · {reportDate(date)}</small>
                </span>
              </span>
              <span data-label="Min">{amount(min)}</span>
              <span data-label="Max">{amount(max)}</span>
              <b data-label="Modal">{amount(value)}</b>
            </button>
          );
        })}
      </div>
      {!compact && lastPage > 0 && <div className="market-pages">
        <button type="button" disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>
        <small>{start + 1}–{start + visible.length} of {rows.length}</small>
        <button type="button" disabled={current === lastPage} onClick={() => setPage(current + 1)}>Next</button>
      </div>}
      <PriceTrend row={selected} />
      {!compact && <CropTip crop={selected.crop} />}
    </>
  );
}

function Market({ district, compact }) {
  const [market, setMarket] = useState("");
  const [search, setSearch] = useState("");
  const params = new URLSearchParams({ district });
  if (market) params.set("market", market);
  const resource = useResource("/api/mandi-prices?" + params, 15 * 60000);
  const { data } = resource;
  const query = search.trim().toLowerCase();
  const matches = data?.rows.filter(row => row.crop.toLowerCase().includes(query));
  const checked = data && new Date(data.checkedAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  });

  return (
    <Panel title={compact ? "Mandi prices" : "Market comparison"} icon={FiTrendingUp}
      to={compact && "/MandiPrices"} action="View market" className="market-panel">
      {!compact && <div className="market-filters">
        <label>Mandi in {district}
          <select value={market} onChange={event => setMarket(event.target.value)}>
            <option value="">District highlights</option>
            {(data?.markets || (market ? [market] : [])).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>Find a crop
          <input type="search" value={search} placeholder="Search listed crops" onChange={event => setSearch(event.target.value)} />
        </label>
      </div>}
      {!data ? <div className="hub-empty" role="status">
        {resource.loading
          ? `Checking mandi reports for ${market || district}… The first lookup may take a little longer.`
          : <>Couldn’t load reports for {market || district}.
            <button type="button" onClick={resource.retry}>Try again</button></>}
      </div> : <>
        <div role="status">
          {data.cached && <p className="market-warning">Showing saved reports because the latest refresh failed.</p>}
          {data.partial && <p className="market-warning">Some market data could not be loaded.</p>}
          {!market && !compact && data.markets.length > 0 &&
            <p className="market-hint">Highlights cover selected reports. Choose a mandi to check its own listings.</p>}
        </div>
        {matches.length ? <>
          <p className="market-hint">₹ per quintal · Modal is the most common wholesale price. Select a row for its trend.</p>
          <PriceList key={query} rows={matches} compact={compact} />
        </> : <div role="status" className="hub-empty">
          {data.rows.length ? "No matching crop in these reports. Try another mandi or crop." :
            <>No reports found in the past 7 days for {market || district}.
              {data.latest && ` Last report found on ${reportDate(data.latest)}.`}</>}
        </div>}
        <p className="market-note">Agmarknet / data.gov.in via <a href="https://mandi-api.vercel.app/" target="_blank"
          rel="noreferrer">Mandi Price API</a> · Checked {checked} IST.
          {!compact && " Reports can be delayed. Confirm prices with the mandi before selling."}</p>
      </>}
    </Panel>
  );
}

export default function MandiPriceGraph({ compact = false }) {
  const { district } = useLocationContext();
  return <Market key={district} district={district} compact={compact} />;
}
