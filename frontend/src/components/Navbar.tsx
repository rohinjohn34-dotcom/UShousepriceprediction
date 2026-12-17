
import { Search, Bell, UserCircle } from "lucide-react";

export default function Navbar() {
  return (
    <header className="navbar">
      <div>
        <h2>Dashboard Overview</h2>
        <p>US Real Estate Valuation Platform</p>
      </div>

      <div className="nav-right">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search properties..." />
        </div>
        <Bell size={21} />
        <UserCircle size={30} />
      </div>
    </header>
  );
}
