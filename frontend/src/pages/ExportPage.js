import React from "react";
import "./ExportPage.css";

const FORMATS = [
  {key:"json",    label:"JSON",    icon:"{ }",desc:"Machine-readable. Perfect for APIs and developers.",    color:"#f59e0b",glow:"rgba(245,158,11,0.3)"},
  {key:"csv",     label:"CSV",     icon:"📊", desc:"Open in Excel or Google Sheets instantly.",             color:"#10b981",glow:"rgba(16,185,129,0.3)"},
  {key:"xml",     label:"XML",     icon:"</>",desc:"Structured markup for enterprise systems.",             color:"#8b5cf6",glow:"rgba(139,92,246,0.3)"},
  {key:"markdown",label:"Markdown",icon:"##", desc:"Human-readable text, great for GitHub documentation.", color:"#06b6d4",glow:"rgba(6,182,212,0.3)"},
  {key:"pdf",     label:"PDF",     icon:"📄", desc:"Shareable report, ready to print or email.",           color:"#ef4444",glow:"rgba(239,68,68,0.3)"},
];

export default function ExportPage() {

  function handleDownload(key) {
    // Direct link to backend — bypasses React router completely
    const url = `http://localhost:5001/api/export/${key}`;
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noreferrer";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return(
    <div className="export-page">
      <div className="card export-hero fade-up">
        <h2 className="section-title">📤 <span>Export Records</span></h2>
        <p className="ex-sub">Download all saved weather records in any format. Data is pulled live from the database every time.</p>
      </div>

      <div className="ex-grid">
        {FORMATS.map(f=>(
          <div className="ex-card fade-up" key={f.key}>
            <div className="ex-icon" style={{background:f.color+"18",color:f.color,boxShadow:`0 4px 18px ${f.glow}`}}>{f.icon}</div>
            <p className="ex-label">{f.label}</p>
            <p className="ex-desc">{f.desc}</p>
            <button
              className="btn ex-btn"
              style={{background:`linear-gradient(135deg,${f.color},${f.color}cc)`,color:"#fff",boxShadow:`0 4px 15px ${f.glow}`}}
              onClick={() => handleDownload(f.key)}
            >
              ⬇ Download {f.label}
            </button>
          </div>
        ))}
      </div>

      <div className="card fade-up">
        <h3 className="info-title">📦 What's included in every export</h3>
        <div className="info-grid">
          {[["📍","Location name"],["🌐","Latitude & Longitude"],["📅","Date range"],["🌡","Min / Max / Avg Temp"],["💧","Humidity"],["💨","Wind speed"],["☁️","Weather condition"],["🕐","Timestamps"]].map(([icon,label])=>(
            <div className="info-item" key={label}><span>{icon}</span><span>{label}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
