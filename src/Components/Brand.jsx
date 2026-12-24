import { Link } from "react-router-dom";

export default function Brand({ className = "auth-brand" }) {
  return (
    <Link className={className} to="/">
      <svg viewBox="0 0 42 46" fill="none" aria-hidden="true">
        <path d="M8 32C1 12 26 13 36 4c6 22-6 39-22 33M5 42l13-17 5 5 8-12" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="m26 18 8-4-1 9Z" fill="currentColor" />
        <circle cx="5" cy="41" r="4" fill="#e8a51e" />
      </svg>
      Digital Kisan Hub
    </Link>
  );
}
