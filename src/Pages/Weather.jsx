import { useLocationContext } from "../context/LocationContext";
import Conditions from "../Components/Conditions";
import News from "../Components/News";

export default function Weather() {
  const { district } = useLocationContext();
  return (
    <>
      <h1>Weather in {district}</h1>
      <div className="hub-grid">
        <div className="hub-stack"><Conditions /></div>
        <News endpoint="/api/weather-alerts" title="Weather updates" />
      </div>
    </>
  );
}
