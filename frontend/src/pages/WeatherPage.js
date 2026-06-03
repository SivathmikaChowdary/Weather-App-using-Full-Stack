import React, { useState } from "react";
import axios from "axios";
import "./WeatherPage.css";

function windDir(deg) {
  return ["N","NE","E","SE","S","SW","W","NW"][Math.round(deg/45)%8];
}
function fmtTime(unix) {
  return new Date(unix*1000).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
}
function fmtDate(str) {
  return new Date(str+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
}
function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function WeatherPage() {
  const [location, setLocation] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [geoLoad,  setGeoLoad]  = useState(false);
  const [error,    setError]    = useState("");
  const [current,  setCurrent]  = useState(null);
  const [forecast, setForecast] = useState(null);
  const [videos,   setVideos]   = useState([]);
  const [saved,    setSaved]    = useState(false);

  async function search(loc) {
    if (!loc.trim()) { setError("Please enter a location."); return; }
    setLoading(true); setError(""); setCurrent(null); setForecast(null); setVideos([]); setSaved(false);
    try {
      const [curRes, fcRes] = await Promise.all([
        axios.get("/api/weather/current", { params: { location: loc } }),
        axios.get("/api/weather/forecast", { params: { location: loc } })
      ]);
      const cur = curRes.data;
      const fc  = fcRes.data;
      setCurrent(cur);
      setForecast(fc);

      // Auto save to records
      const today = todayStr();
      axios.post("/api/records", {
        location: cur.city,
        start_date: today,
        end_date: today,
        notes: "Auto-saved from weather search"
      }).then(() => setSaved(true)).catch(() => {});

      axios.get("/api/youtube", { params: { location: loc } })
        .then(r => setVideos(r.data.videos || [])).catch(() => {});

    } catch(e) {
      setError(e.response?.data?.error || "Location not found. Please try again.");
    } finally { setLoading(false); }
  }

  function useMyLocation() {
    if (!navigator.geolocation) { setError("Geolocation not supported."); return; }
    setGeoLoad(true); setError("");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const q = pos.coords.latitude.toFixed(4) + "," + pos.coords.longitude.toFixed(4);
        setLocation(q); setGeoLoad(false); search(q);
      },
      () => { setError("Could not get your location."); setGeoLoad(false); }
    );
  }

  return (
    <div className="weather-page">
      <div className="card search-card fade-up">
        <p className="search-title">What's the weather like?</p>
        <p className="search-hint">City name · Zip code · Landmark · GPS coordinates (lat, lon)</p>
        <div className="search-row">
          <input
            value={location}
            onChange={e=>setLocation(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&search(location)}
            placeholder="e.g. Tokyo, 10001, Eiffel Tower, 13.08,80.27"
          />
          <button className="btn btn-primary" onClick={()=>search(location)} disabled={loading}>
            {loading ? <><span className="spinner"/> Searching</> : "Search"}
          </button>
          <button className="btn btn-outline" onClick={useMyLocation} disabled={geoLoad}>
            {geoLoad ? <span className="spinner"/> : "My Location"}
          </button>
        </div>
        {error && <div className="alert alert-error">Error: {error}</div>}
        {saved && <div className="alert alert-success">Weather data saved to Records automatically!</div>}
      </div>

      {current && (
        <div className="card current-card fade-up">
          <div className="current-top">
            <div>
              <h2 className="city-name">{current.city}, {current.country}</h2>
              <p className="wx-desc">{current.description}</p>
              <p className="wx-coords">{current.lat && current.lat.toFixed(3)}, {current.lon && current.lon.toFixed(3)}</p>
            </div>
            <div className="temp-block">
              <img className="wx-icon" src={"https://openweathermap.org/img/wn/"+current.icon+"@2x.png"} alt={current.description}/>
              <span className="temp-main">{Math.round(current.temperature)}C</span>
            </div>
          </div>
          <div className="details-grid">
            {[
              {icon:"🌡",label:"Feels Like",  val:Math.round(current.feels_like)+"C"},
              {icon:"💧",label:"Humidity",    val:current.humidity+"%"},
              {icon:"💨",label:"Wind",        val:current.wind_speed+" km/h "+windDir(current.wind_deg)},
              {icon:"👁",label:"Visibility",  val:(current.visibility/1000).toFixed(1)+" km"},
              {icon:"📊",label:"Pressure",    val:Math.round(current.pressure)+" hPa"},
              {icon:"🌡",label:"High / Low",  val:Math.round(current.temp_max)+"° / "+Math.round(current.temp_min)+"°"},
              {icon:"🌅",label:"Sunrise",     val:fmtTime(current.sunrise)},
              {icon:"🌇",label:"Sunset",      val:fmtTime(current.sunset)},
            ].map(d=>(
              <div className="detail-box" key={d.label}>
                <span className="d-icon">{d.icon}</span>
                <p className="d-label">{d.label}</p>
                <p className="d-val">{d.val}</p>
              </div>
            ))}
          </div>
          <div className="map-wrap">
            <iframe title="map" width="100%" height="260" frameBorder="0"
              src={"https://maps.google.com/maps?q="+current.lat+","+current.lon+"&z=11&output=embed"}
            />
          </div>
        </div>
      )}

      {forecast && (
        <div className="card fade-up">
          <h3 className="section-title">5-Day Forecast</h3>
          <div className="forecast-grid">
            {forecast.forecast.map(function(day){
              return (
                <div className="forecast-day" key={day.date}>
                  <p className="f-date">{fmtDate(day.date)}</p>
                  <img className="f-icon" src={"https://openweathermap.org/img/wn/"+day.icon+"@2x.png"} alt={day.description}/>
                  <p className="f-desc">{day.description}</p>
                  <p className="f-temps">
                    <span className="hi">{Math.round(day.temp_max)}°</span>
                    <span className="lo"> / {Math.round(day.temp_min)}°</span>
                  </p>
                  <p className="f-extra">{day.humidity}% {day.wind_speed}km/h</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {videos.length > 0 && (
        <div className="card fade-up">
          <h3 className="section-title">Explore {current && current.city}</h3>
          <div className="video-grid">
            {videos.map(function(v){
              return (
                <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="video-card">
                  <div className="v-thumb-wrap">
                    <img src={v.thumbnail} alt={v.title} className="v-thumb"/>
                    <div className="v-play">Play</div>
                  </div>
                  <div className="v-info">
                    <p className="v-title">{v.title}</p>
                    <p className="v-ch">{v.channel}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
