import { useLocationContext } from "../context/LocationContext";
import MandiPriceGraph from "../Components/MandiPriceGraph";

export default function MandiPrices() {
  const { district } = useLocationContext();
  return (
    <div className="market-page">
      <h1>Mandi prices in {district}</h1>
      <MandiPriceGraph />
    </div>
  );
}
