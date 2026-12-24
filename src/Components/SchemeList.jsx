import { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { LuLandmark, LuWheat } from "react-icons/lu";
import { useResource } from "../utils/useResource";
import { Panel, Empty } from "./Panel";

export default function SchemeList({ compact = false }) {
  const resource = useResource("/data/gov-schemes.json");
  const [filter, setFilter] = useState("All");
  const schemes = (resource.data?.government_schemes || []).flatMap(group =>
    group.schemes.map(scheme => ({
      ...scheme,
      type: group.scheme_type.includes("Maharashtra") ? "Maharashtra" : "Central",
    })));
  const visible = schemes.filter(s => filter === "All" || filter === s.type);
  return (
    <Panel title={compact ? "Government schemes" : "Scheme directory"} icon={LuLandmark}
      to={compact && "/GovSchemes"} action="All schemes" className="scheme-panel">
      {!compact && <div className="scheme-tabs" role="group" aria-label="Filter by government">
        {["All", "Central", "Maharashtra"].map(type =>
          <button key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>)}
      </div>}
      {!visible.length ? <Empty resource={resource} label="schemes" /> :
        <div className="scheme-grid">
          {visible.slice(0, compact ? 3 : visible.length).map(scheme => (
            <a className="scheme-card" key={scheme.name} href={scheme.link} target="_blank" rel="noopener noreferrer">
              <small>{scheme.type === "Central" ? <LuLandmark /> : <LuWheat />}{scheme.type} government</small>
              <h3>{scheme.name}</h3>
              <span className="text-link">View scheme <FiArrowUpRight /></span>
            </a>
          ))}
        </div>}
    </Panel>
  );
}
