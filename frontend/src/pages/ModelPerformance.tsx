
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const API_URL = import.meta.env.VITE_API_URL;

interface Feature {
  Feature: string;
  Importance: number;
}

interface Metrics {
  mae: number;
  rmse: number;
  r2_score: number;
  training_algorithm: string;
  training_states: string[];
}

export default function ModelPerformance() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/feature-importance`).then(res => {
        if (!res.ok) throw new Error("Unable to load feature importance");
        return res.json();
      }),
      fetch(`${API_URL}/model-metrics`).then(res => {
        if (!res.ok) throw new Error("Unable to load model metrics");
        return res.json();
      })
    ])
      .then(([featureData, metricData]) => {
        setFeatures(featureData.features);
        setMetrics(metricData);
      })
      .catch(() => setError("Unable to connect to backend"));
  }, []);

  const money = (value: number) =>
    "$" + value.toLocaleString("en-US", {
      maximumFractionDigits: 0
    });

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Model Performance</h1>
        <p>
          CatBoost valuation model trained using residential sales data from IL, NY and PA.
        </p>
      </div>

      {error && <p>{error}</p>}

      {metrics && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Mean Absolute Error</h3>
              <h2>{money(metrics.mae)}</h2>
            </div>

            <div className="stat-card">
              <h3>Root Mean Squared Error</h3>
              <h2>{money(metrics.rmse)}</h2>
            </div>

            <div className="stat-card">
              <h3>R² Score</h3>
              <h2>{(metrics.r2_score * 100).toFixed(2)}%</h2>
            </div>
          </div>

          <div className="prediction-form">
            <h3>Model Information</h3>
            <p>
              Note: Model estimates are experimental and may not reflect actual market value.
            </p>
            <p>Algorithm: {metrics.training_algorithm}</p>
            <p>Training States: {metrics.training_states.join(", ")}</p>
          </div>
        </>
      )}

      <div className="prediction-form">
        <h3>Feature Importance Analysis</h3>

        {features.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={features}
              layout="vertical"
              margin={{ left: 30, right: 30 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="Feature" type="category" width={120} />
              <Tooltip />
              <Bar
                dataKey="Importance"
                fill="#6366f1"
                name="Importance (%)"
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p>Loading feature importance...</p>
        )}
      </div>
    </div>
  );
}
