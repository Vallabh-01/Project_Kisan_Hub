import { Link } from "react-router-dom";
import { FiArrowRight, FiTrendingUp } from "react-icons/fi";
import { LuCloudSun, LuLandmark, LuSprout } from "react-icons/lu";
import Brand from "../Components/Brand";

export default function HeroSection() {
  return (
    <main className="hub landing">
      <header className="hub-width hub-bar">
        <Brand className="hub-brand" />
        <div className="hub-actions">
          <Link className="text-link" to="/login">Log in</Link>
          <Link className="hub-button" to="/signup">Sign up <FiArrowRight /></Link>
        </div>
      </header>
      <div className="hub-width">
        <section className="landing-hero">
          <span className="landing-tag"><LuSprout /> For Maharashtra’s farmers</span>
          <h1>Track. Plan.<br /><em>Grow.</em></h1>
          <p>Compare mandi prices, check your local forecast and find government schemes for your farm.</p>
          <Link className="hub-button" to="/signup">Create your account <FiArrowRight /></Link>
        </section>
        <div className="landing-features">
          <section><FiTrendingUp /><div><h2>Mandi prices</h2><p>Compare crop prices and follow market trends in your district.</p></div></section>
          <section><LuCloudSun /><div><h2>Local weather</h2><p>Plan fieldwork with daily forecasts and weather updates.</p></div></section>
          <section><LuLandmark /><div><h2>Government schemes</h2><p>Explore central and Maharashtra programmes for farmers.</p></div></section>
        </div>
      </div>
    </main>
  );
}
