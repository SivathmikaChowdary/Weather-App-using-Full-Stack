import React, { useState } from "react";
import WeatherPage from "./pages/WeatherPage";
import RecordsPage from "./pages/RecordsPage";
import ExportPage  from "./pages/ExportPage";
import "./App.css";

const NAV = [
  { key:"weather", label:"🌤 Weather" },
  { key:"records", label:"📋 Records" },
  { key:"export",  label:"📤 Export"  },
];

export default function App() {
  const [tab, setTab] = useState("weather");
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo">⛅</div>
            <div>
              <h1 className="brand-name">WeatherScope</h1>
              <p className="brand-sub">by <strong>Sivathmika Chowdary</strong> · PM Accelerator</p>
            </div>
          </div>
          <nav className="nav-tabs">
            {NAV.map(n => (
              <button key={n.key} className={`nav-tab ${tab===n.key?"active":""}`} onClick={()=>setTab(n.key)}>
                {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {tab==="weather" && <WeatherPage />}
        {tab==="records" && <RecordsPage />}
        {tab==="export"  && <ExportPage />}
      </main>

      <footer className="app-footer">
        <p>
          <strong>PM Accelerator</strong> — The world's #1 AI-powered Product Management career platform.
          We help PMs at all levels break into top companies, grow their skills, and land their dream roles
          through expert coaching, real-world projects, and an elite PM community.{" "}
          <a href="https://www.linkedin.com/school/product-manager-accelerator/" target="_blank" rel="noreferrer">
            View on LinkedIn →
          </a>
        </p>
      </footer>
    </div>
  );
}
