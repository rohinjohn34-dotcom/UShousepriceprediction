
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

interface Property {
  city: string;
  state_sale: string;
  property_type: string;
  sale_price: number | string;
  sale_date: string;
  bedrooms: number | string;
  bathrooms: number | string;
  building_sqft: number | string;
}

function Properties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/properties`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load properties");
        return res.json();
      })
      .then((data) => {
        setProperties(data.properties);
        setTotalRecords(data.total_records);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (price: number | string) => {
    const value = Number(price);
    return Number.isFinite(value)
      ? value.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        })
      : "N/A";
  };

  return (
    <div className="dashboard-content">
      <h1>Property Listings</h1>
      <p>Latest residential property sale records</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Records</h3>
          <h2>{totalRecords.toLocaleString()}</h2>
        </div>
        <div className="stat-card">
          <h3>Displayed Properties</h3>
          <h2>{properties.length}</h2>
        </div>
      </div>

      {loading && <p>Loading properties...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>City</th>
                <th>State</th>
                <th>Property Type</th>
                <th>Sale Price</th>
                <th>Sale Date</th>
                <th>Bedrooms</th>
                <th>Bathrooms</th>
                <th>Area (sqft)</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((property, index) => (
                <tr key={index}>
                  <td>{property.city}</td>
                  <td>{property.state_sale}</td>
                  <td>{property.property_type.replace("_", " ")}</td>
                  <td>{formatPrice(property.sale_price)}</td>
                  <td>{property.sale_date?.slice(0, 10) || "N/A"}</td>
                  <td>{property.bedrooms}</td>
                  <td>{property.bathrooms}</td>
                  <td>{property.building_sqft}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Properties;
