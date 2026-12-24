import { createElement } from "react";
import { NavLink } from "react-router-dom";
import { FiGrid, FiTrendingUp, FiCloud, FiFileText, FiUser } from "react-icons/fi";
import Brand from "./Brand";
import DistrictSelect from "./DistrictSelect";

const sections = [
  ["/dashboard", "Dashboard", FiGrid],
  ["/MandiPrices", "Mandi prices", FiTrendingUp],
  ["/weather", "Weather", FiCloud],
  ["/GovSchemes", "Schemes", FiFileText],
];

export default function Navbar({ districts, profile }) {
  return (
    <header className="hub-header">
      <div className="hub-width hub-bar">
        <Brand className="hub-brand" />
        <nav aria-label="Main">
          {sections.map(([path, title, icon]) => (
            <NavLink key={path} to={path}>{createElement(icon, { "aria-hidden": true })}{title}</NavLink>
          ))}
          <NavLink className="mobile-account" to="/userprofile"><FiUser />Profile</NavLink>
        </nav>
        <div className="hub-actions">
          <DistrictSelect districts={districts} />
          <NavLink className="hub-avatar" to="/userprofile" aria-label="My profile">
            {profile?.profileImage ? <img src={profile.profileImage} alt="" /> :
              profile?.firstName ? (profile.firstName[0] + (profile.lastName?.[0] || "")).toUpperCase() : <FiUser />}
          </NavLink>
        </div>
      </div>
    </header>
  );
}
