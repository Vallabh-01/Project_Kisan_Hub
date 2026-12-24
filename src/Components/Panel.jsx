import { createElement } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export function Panel({ title, icon, to, action, children, className = "" }) {
  return (
    <section className={`hub-panel ${className}`}>
      <div className="panel-header">
        <h2>{createElement(icon, { "aria-hidden": true })}{title}</h2>
        {to && <Link className="text-link" to={to}>{action} <FiArrowRight /></Link>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ resource, label }) {
  return (
    <div className="hub-empty" role="status">
      {resource.loading ? `Loading ${label}…` : <>No {label} available. <button type="button" onClick={resource.retry}>Try again</button></>}
    </div>
  );
}
