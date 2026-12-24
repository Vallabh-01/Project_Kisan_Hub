import { FiCloud, FiWind, FiDroplet, FiSunrise, FiSunset, FiEye, FiActivity } from "react-icons/fi";
import { useLocationContext } from "../context/LocationContext";
import { useResource } from "../utils/useResource";
import { forecastDays } from "../utils/hubData";
import getWeatherIcon from "../utils/getWeatherIcon";
import TrendChart from "./TrendChart";
import { Panel, Empty } from "./Panel";

const clock = seconds => new Date(seconds * 1000).toLocaleTimeString("en-IN", {
  timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit",
});

function WeatherIcon({ condition }) {
  return condition && <img className="sky-icon" src={getWeatherIcon(condition.main, condition.icon)}
    alt={condition.description || condition.main} />;
}

export default function Conditions({ compact = false }) {
  const { district } = useLocationContext();
  const query = "?district=" + encodeURIComponent(district);
  const current = useResource("/api/weather/current" + query);
  const forecast = useResource("/api/weather/forecast" + query);
  const weather = current.data;
  const days = forecastDays(forecast.data?.list || []).slice(0, compact ? 3 : 5);

  return (
    <>
      <Panel title={compact ? "Weather" : "Current conditions"} icon={FiCloud}
        to={compact && "/weather"} action="Full forecast" className="weather-panel">
        {weather?.main && weather.weather?.[0] ? (
          <>
            <div className="current-sky">
              <WeatherIcon condition={weather.weather[0]} />
              <b>{Math.round(weather.main.temp)}°C</b>
              <div><strong>{weather.weather[0].description}</strong>
                <small>Feels like {Math.round(weather.main.feels_like)}°C</small></div>
            </div>
            <div className="climate">
              <span><FiDroplet />Humidity <b>{weather.main.humidity}%</b></span>
              <span><FiWind />Wind <b>{weather.wind.speed} m/s</b></span>
              {!compact && <>
                <span><FiEye />Visibility <b>{weather.visibility / 1000} km</b></span>
                <span><FiSunrise />Sunrise <b>{clock(weather.sys.sunrise)}</b></span>
                <span><FiSunset />Sunset <b>{clock(weather.sys.sunset)}</b></span>
              </>}
            </div>
          </>
        ) : <Empty resource={current} label="current weather" />}
        {!compact && <h3>Daily forecast</h3>}
        {days.length ? (
          <div className="daily-sky">
            {days.map(day => <div key={day.date}>
              <span>{day.date}</span>
              <WeatherIcon condition={day.condition} />
              <div><b>{day.high}°</b> <small>{day.low}°</small></div>
              {!compact && <small>{day.condition?.main}</small>}
            </div>)}
          </div>
        ) : <Empty resource={forecast} label="forecast" />}
      </Panel>
      {!compact && days.length > 0 &&
        <Panel title="Forecast highs" icon={FiActivity}>
          <TrendChart temperature data={days.map(day => ({ date: day.date, value: day.high }))} />
        </Panel>}
    </>
  );
}
