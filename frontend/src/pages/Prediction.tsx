
import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { Calculator } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function Prediction() {
  const [area, setArea] = useState("");
  const [lotArea, setLotArea] = useState("");
  const [unit, setUnit] = useState("sqft");
  const [location, setLocation] = useState("");
  const [state, setState] = useState("IL");
  const [cities, setCities] = useState<string[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);

  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("2");
  const [year, setYear] = useState("");
  const [propertyType, setPropertyType] = useState("single_family");

  const [prediction, setPrediction] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load cities whenever selected state changes
  useEffect(() => {
    async function loadCities() {
      setCitiesLoading(true);
      setLocation("");
      setCities([]);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/cities?state=${state}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Unable to load cities");
        }

        setCities(data.cities || []);
      } catch {
        setError("Unable to load cities. Check backend server.");
      } finally {
        setCitiesLoading(false);
      }
    }

    loadCities();
  }, [state]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const value = Number(area);

    if (!value || value <= 0) {
      alert("Enter a valid property area");
      return;
    }

    if (year && (Number(year) < 1700 || Number(year) > 2026)) {
      alert("Enter a valid year built");
      return;
    }

    let sqft = value;

    if (unit === "sqm") sqft = value * 10.7639;
    if (unit === "acre") sqft = value * 43560;

    let lotSqft: number | null = lotArea ? Number(lotArea) : null;

    if (lotSqft !== null && lotSqft <= 0) {
      alert("Enter a valid lot area");
      return;
    }

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          state_sale: state,
          city: location.trim(),
          property_type: propertyType,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          building_sqft: sqft,
          lot_sqft: lotSqft,
          year_built: year ? Number(year) : null,
          sale_year: 2026,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Prediction failed");
      }

      setPrediction(result.predicted_price);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <h1>Property Price Prediction</h1>
        <p>Enter property details to estimate its sale price.</p>
      </div>

      <form className="prediction-form" onSubmit={handleSubmit}>
        <h3>
          <Calculator size={20} /> Property Information
        </h3>

        <div className="form-grid">
          <div>
            <label>Building Area</label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Enter building area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Measurement Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="sqft">Square Feet</option>
              <option value="sqm">Square Meters</option>
              <option value="acre">Acres</option>
            </select>
          </div>

          <div>
            <label>Lot Area (Square Feet)</label>
            <input
              type="number"
              min="0"
              placeholder="Optional"
              value={lotArea}
              onChange={(e) => setLotArea(e.target.value)}
            />
          </div>

          <div>
            <label>State</label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
            >
              <option value="IL">Illinois (IL)</option>
              <option value="NY">New York (NY)</option>
              <option value="PA">Pennsylvania (PA)</option>
            </select>
          </div>

          <div>
            <label>City</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              disabled={citiesLoading || cities.length === 0}
            >
              <option value="">
                {citiesLoading ? "Loading cities..." : "Select City"}
              </option>

              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Bedrooms</label>
            <input
              type="number"
              min="0"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
            />
          </div>

          <div>
            <label>Bathrooms</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
            />
          </div>

          <div>
            <label>Year Built</label>
            <input
              type="number"
              min="1700"
              max="2026"
              placeholder="e.g. 2015"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </div>

          <div>
            <label>Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="single_family">Single Family</option>
              <option value="condo">Condo</option>
              <option value="multi_family">Multi Family</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="predict-button"
          disabled={loading || citiesLoading || !location}
        >
          <Calculator size={18} />
          {loading ? "Predicting..." : "Predict Property Price"}
        </button>
      </form>

      {error && (
        <div className="prediction-result">
          <h3>Prediction Error</h3>
          <p>{error}</p>
        </div>
      )}

      {prediction !== null && (
        <div className="prediction-result">
          <h3>Estimated Property Price</h3>
          <h2>
            ${prediction.toLocaleString("en-US", {
              maximumFractionDigits: 2,
            })}
          </h2>
          <p>Predicted value in USD</p>
          <p>
            {location}, {state} | {propertyType.replace("_", " ")}
          </p>
          <p>{bedrooms} Bedrooms | {bathrooms} Bathrooms</p>
          <p>
            Building Area: {Math.round(
              unit === "sqm" ? Number(area) * 10.7639 :
              unit === "acre" ? Number(area) * 43560 :
              Number(area)
            ).toLocaleString("en-US")} sq ft
          </p>
          <p>Model: CatBoost Regressor</p>
          <p>Valuation year: 2026</p>
          <p>Note: This is a model estimate, not a guaranteed market value.</p>
        </div>
      )}
    </div>
  );
}
