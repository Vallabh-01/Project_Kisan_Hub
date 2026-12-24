import { FiChevronDown, FiMapPin } from "react-icons/fi";
import { useLocationContext } from "../context/LocationContext";

export default function DistrictSelect({ districts }) {
  const { district, setDistrict } = useLocationContext();
  return (
    <label className="district-picker">
      <FiMapPin aria-hidden="true" />
      <select aria-label="Select district" value={district} onChange={e => setDistrict(e.target.value)}>
        {(districts.length ? districts : [district]).map(d => <option key={d}>{d}</option>)}
      </select>
      <FiChevronDown aria-hidden="true" />
    </label>
  );
}
