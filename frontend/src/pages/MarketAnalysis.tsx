
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

const API_URL = import.meta.env.VITE_API_URL;

interface MarketData {
  state_sale: string;
  total_sales: number;
  average_price: number;
  median_price: number;
}

export default function MarketAnalysis() {
  const [data, setData] = useState<MarketData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/market-analysis`)
      .then(res => {
        if (!res.ok) throw new Error("Unable to load market data");
        return res.json();
      })
      .then(result => setData(result.market_data))
      .catch(err => setError(err.message));
  }, []);

  const money = (value: number) =>
    "$" + value.toLocaleString("en-US", {
      maximumFractionDigits: 0
    });

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Market Analysis</h1>
        <p>
          Residential property sales across Illinois, New York and Pennsylvania (2018–2026).
        </p>
      </div>

      {error && <p>{error}</p>}

      {data.map(item => (
        <div className="prediction-form" key={item.state_sale}>
          <h3>{item.state_sale}</h3>
          <p>Total Sales: {item.total_sales.toLocaleString()}</p>
          <p>Average Price: {money(item.average_price)}</p>
          <p>Median Price: {money(item.median_price)}</p>
        </div>
      ))}

      <div className="prediction-form">
        <h3>State-wise Average Property Prices</h3>

        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="state_sale" />
              <YAxis tickFormatter={value => `$${value / 1000}K`} />
              <Tooltip formatter={(value) => money(Number(value))} />
              <Legend />
              <Bar
                dataKey="average_price"
                fill="#6366f1"
                name="Average Price"
              />
              <Bar
                dataKey="median_price"
                fill="#10b981"
                name="Median Price"
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          !error && <p>Loading market data...</p>
        )}
      </div>
    </div>
  );
}
