
import {
  House, DollarSign, MapPin, TrendingUp
} from "lucide-react";

import StatCard from "../components/StatCard";
import Charts from "../components/Charts";

export default function Dashboard() {
  return (
    <div className="dashboard-content">

      <div className="welcome-section">
        <h1>Real Estate Overview</h1>
        <p>Explore US property market insights and valuation data.</p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Properties"
          value="814,721"
          change="Sample dataset"
          icon={House}
        />

        <StatCard
          title="Average Property Value"
          value="$385,000"
          change="Sample estimate"
          icon={DollarSign}
        />

        <StatCard
          title="States Covered"
          value="3"
          change="Illinois, New York & Pennsylvania"
          icon={MapPin}
        />

        <StatCard
          title="Market Growth"
          value="4.8%"
          change="Illustrative figure"
          icon={TrendingUp}
        />
      </div>

      <Charts />

    </div>
  );
}
