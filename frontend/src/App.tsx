
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Prediction from "./pages/Prediction";
import MarketAnalysis from "./pages/MarketAnalysis";
import ModelPerformance from "./pages/ModelPerformance";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <Navbar />

        {activePage === "Overview" && <Dashboard />}

        {activePage === "Properties" && <Properties />}

        {activePage === "Price Prediction" && <Prediction />}

        {activePage === "Market Analysis" && <MarketAnalysis />}

        {activePage === "Model Performance" && <ModelPerformance />}

      </main>
    </div>
  );
}

export default App;
