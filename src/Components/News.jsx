import { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { LuNewspaper } from "react-icons/lu";
import { useResource } from "../utils/useResource";
import { localDate } from "../utils/hubData";
import { Panel, Empty } from "./Panel";

function sourceLine(item) {
  const source = item.source_name || item.source?.name || "News";
  const date = new Date(item.publishedAt || item.pubDate);
  return Number.isNaN(date.getTime()) ? source : source + " · " + localDate(date, { day: "numeric", month: "short" });
}

export default function News({ endpoint, title }) {
  const resource = useResource(endpoint);
  const [expanded, setExpanded] = useState(false);
  const items = (resource.data?.results || []).filter(item => item.title && /^https?:\/\//i.test(item.link || item.url));
  return (
    <Panel title={title} icon={LuNewspaper} className="news-panel">
      {items.length === 0 ? <Empty resource={resource} label="updates" /> :
        items.slice(0, expanded ? items.length : 3).map((item, i) => (
          <a key={i} href={item.link || item.url} className="headline" target="_blank" rel="noopener noreferrer">
            <span><small>{sourceLine(item)}</small>
              {item.title}</span><FiArrowUpRight />
          </a>
        ))}
      {items.length > 3 && <button className="text-link" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
        {expanded ? "Show fewer" : "Show all updates"}
      </button>}
    </Panel>
  );
}
