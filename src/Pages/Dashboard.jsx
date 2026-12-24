import { FiCalendar } from "react-icons/fi";
import { useOutletContext } from "react-router-dom";
import { localDate } from "../utils/hubData";
import { useResource } from "../utils/useResource";
import MandiPriceGraph from "../Components/MandiPriceGraph";
import Conditions from "../Components/Conditions";
import SchemeList from "../Components/SchemeList";
import News from "../Components/News";

export default function Dashboard() {
  const { account } = useOutletContext();
  const quotes = useResource("/data/quotes.json");
  const now = new Date();
  const hour = Number(now.toLocaleTimeString("en-GB", { hour: "2-digit", timeZone: "Asia/Kolkata" }));
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const date = localDate(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const quote = quotes.data?.[Math.floor((now.getTime() + 19800000) / 86400000) % quotes.data.length];

  return (
    <>
      <section className="hub-welcome">
        <span><FiCalendar />{date}</span>
        <h1>Good {greeting}, <em>{account.profile?.firstName || "Kisan"}!</em></h1>
        {quote && <p>{quote}</p>}
      </section>
      <div className="hub-grid">
        <div className="hub-stack">
          <MandiPriceGraph compact />
          <SchemeList compact />
        </div>
        <div className="hub-stack">
          <Conditions compact />
          <News endpoint="/api/agri-news" title="Agriculture news" />
        </div>
      </div>
    </>
  );
}
