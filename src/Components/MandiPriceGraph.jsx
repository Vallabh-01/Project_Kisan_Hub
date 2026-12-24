import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FiTrendingUp, FiTrendingDown, FiMinus } from "react-icons/fi";
import { GiTomato, GiWheat, GiSprout, GiCottonFlower, GiGrapes, GiCorn } from "react-icons/gi";
import { LuSprout } from "react-icons/lu";
import { priceSeries, rupees } from "../utils/hubData";
import { useResource } from "../utils/useResource";
import { useLocationContext } from "../context/LocationContext";
import TrendChart from "./TrendChart";
import { Panel, Empty } from "./Panel";

const crops = { Tomato: GiTomato, Wheat: GiWheat, Cotton: GiCottonFlower, Grapes: GiGrapes, Maize: GiCorn };

function CropTip({ crop }) {
  const tips = useResource("/data/tips.json");
  const tip = tips.data?.[crop.toLowerCase().replaceAll(" ", "_")];
  return tip && <div className="crop-tip"><LuSprout /><div><b>{crop} tip</b><p>{tip}</p></div></div>;
}

export default function MandiPriceGraph({ compact = false }) {
  const { markets } = useOutletContext();
  const { district } = useLocationContext();
  const [selection, setSelection] = useState(null);
  const rows = (markets.data || []).filter(row => row.District === district)
    .map(row => ({ ...row, series: priceSeries(row.Prices) })).filter(row => row.series.length);
  const index = selection?.district === district ? selection.index : 0;
  const selected = rows[index];

  return (
    <Panel title={compact ? "Mandi prices" : "Market comparison"} icon={FiTrendingUp}
      to={compact && "/MandiPrices"} action="View market" className="market-panel">
      {!selected ? <Empty resource={markets} label="prices" /> : (
        <>
          <div className="price-list">
            <div className="price-line price-labels">
              <span>Crop &amp; mandi</span><span>{selected.series.at(-1).date}</span>
              <span>{selected.series.at(-2)?.date}</span><span>Change</span>
            </div>
            {rows.map((row, i) => {
              const Icon = crops[row.Commodity] || GiSprout;
              const price = row.series.at(-1).value;
              const previous = row.series.at(-2)?.value;
              const diff = price - previous;
              const Direction = diff > 0 ? FiTrendingUp : diff < 0 ? FiTrendingDown : FiMinus;
              return (
                <button type="button" key={i} className="price-line crop-row" aria-pressed={i === index}
                  onClick={() => setSelection({ district, index: i })}>
                  <span className="crop-title">
                    <span className="crop-glyph" data-crop={row.Commodity}><Icon /></span>
                    <span><strong>{row.Commodity}</strong> <small>{row.Variety}</small><small>{row["Mandi Name"]}</small></span>
                  </span>
                  <b>{rupees(price)}</b>
                  <span>{previous == null ? "—" : rupees(previous)}</span>
                  <span className={`delta ${diff > 0 ? "up" : diff < 0 ? "down" : ""}`}>
                    <Direction />{previous == null ? "—" : (diff > 0 ? "+" : "") + diff}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="trend-heading">
            <h3>{selected.Commodity} price trend</h3>
            <small>{selected.series[0].date} – {selected.series.at(-1).date}</small>
          </div>
          <TrendChart data={selected.series} />
          <p className="market-note">Historical prices · Select a crop to see its trend.</p>
          {!compact && <CropTip crop={selected.Commodity} />}
        </>
      )}
    </Panel>
  );
}
