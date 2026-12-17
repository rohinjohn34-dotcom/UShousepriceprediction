
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from "recharts";

const priceData = [
  { month: "Jan", price: 320 },
  { month: "Feb", price: 340 },
  { month: "Mar", price: 335 },
  { month: "Apr", price: 360 },
  { month: "May", price: 380 },
  { month: "Jun", price: 400 },
];

const stateData = [
  { state: "Texas", price: 350 },
  { state: "Florida", price: 390 },
  { state: "California", price: 520 },
  { state: "New York", price: 460 },
  { state: "Colorado", price: 410 },
];

export default function Charts() {
  return (
    <div className="charts-grid">
      <div className="chart-card">
        <h3>Property Price Trends</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={priceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#2563eb"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Average Prices by State</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={stateData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="state" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="price" fill="#16a34a" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
