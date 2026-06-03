import React, { useState, useEffect, useCallback } from "react";
import { createRecord, getRecords, updateRecord, deleteRecord } from "../api";
import "./RecordsPage.css";

const EMPTY = { location:"", start_date:"", end_date:"", notes:"" };

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [search,  setSearch]  = useState("");
  const [loading, setLoading] = useState(false);
  const [form,    setForm]    = useState(EMPTY);
  const [editId,  setEditId]  = useState(null);
  const [msg,     setMsg]     = useState({type:"",text:""});
  const [sub,     setSub]     = useState(false);
  const [show,    setShow]    = useState(false);

  const load = useCallback(async()=>{
    setLoading(true);
    try{const d=await getRecords({page,limit:10,search});setRecords(d.records);setTotal(d.total);}
    catch(e){flash("error",e.response?.data?.error||e.message);}
    finally{setLoading(false);}
  },[page,search]);

  useEffect(()=>{load();},[load]);

  function flash(type,text){setMsg({type,text});setTimeout(()=>setMsg({type:"",text:""}),4000);}
  function startEdit(r){setEditId(r.id);setForm({location:r.location,start_date:r.start_date,end_date:r.end_date,notes:r.notes||""});setShow(true);window.scrollTo({top:0,behavior:"smooth"});}
  function cancel(){setEditId(null);setForm(EMPTY);setShow(false);}

  async function handleSubmit(e){
    e.preventDefault();
    if(!form.location||!form.start_date||!form.end_date){flash("error","Location, start date and end date are required.");return;}
    setSub(true);
    try{
      if(editId){await updateRecord(editId,form);flash("success","Record updated!");}
      else{await createRecord(form);flash("success","Weather data saved to database!");}
      cancel();load();
    }catch(e){flash("error",e.response?.data?.error||e.message);}
    finally{setSub(false);}
  }

  async function del(id){
    if(!window.confirm("Delete this record?"))return;
    try{await deleteRecord(id);flash("success","Deleted.");load();}
    catch(e){flash("error",e.response?.data?.error||e.message);}
  }

  const pages = Math.ceil(total/10);

  return(
    <div className="records-page">
      <div className="rec-header">
        <h2 className="section-title">📋 <span>Weather Records</span></h2>
        {!show && <button className="btn btn-primary" onClick={()=>setShow(true)}>+ New Record</button>}
      </div>

      {msg.text && <div className={`alert alert-${msg.type==="error"?"error":"success"}`}>{msg.type==="error"?"⚠️":"✅"} {msg.text}</div>}

      {show && (
        <div className="card form-card fade-up">
          <h3 className="form-title">{editId?"✏️ Edit Record":"➕ New Weather Record"}</h3>
          <form onSubmit={handleSubmit} noValidate className="rec-form">
            <div className="fg">
              <label>Location *</label>
              <input value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} placeholder="City, zip code, or GPS coordinates" required/>
            </div>
            <div className="row2">
              <div className="fg">
                <label>Start Date *</label>
                <input type="date" value={form.start_date} onChange={e=>setForm(p=>({...p,start_date:e.target.value}))} required/>
              </div>
              <div className="fg">
                <label>End Date *</label>
                <input type="date" value={form.end_date} onChange={e=>setForm(p=>({...p,end_date:e.target.value}))} required/>
              </div>
            </div>
            <div className="fg">
              <label>Notes</label>
              <textarea rows={2} value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} placeholder="Optional notes…"/>
            </div>
            <div className="form-btns">
              <button className="btn btn-primary" type="submit" disabled={sub}>
                {sub?<><span className="spinner"/> Saving…</>:(editId?"Update":"💾 Save & Fetch Weather")}
              </button>
              <button className="btn btn-outline" type="button" onClick={cancel}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card fade-up">
        <div className="toolbar">
          <input className="srch" placeholder="🔍 Search by location…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
          <span className="cnt">{total} record{total!==1?"s":""}</span>
        </div>

        {loading ? (
          <div className="state-row"><span className="spinner"/> Loading…</div>
        ) : records.length===0 ? (
          <div className="empty"><span>🌤</span>No records yet. Create one above!</div>
        ) : (
          <>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr>
                  <th>Location</th><th>Date Range</th><th>Avg Temp</th>
                  <th>Humidity</th><th>Wind</th><th>Condition</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {records.map(r=>(
                    <tr key={r.id}>
                      <td><div className="loc"><strong>{r.location}</strong><span className="co">{r.latitude?.toFixed(2)}, {r.longitude?.toFixed(2)}</span></div></td>
                      <td>{r.start_date} → {r.end_date}</td>
                      <td><span className="badge">{r.temperature_avg?.toFixed(1)}°C</span></td>
                      <td>{r.humidity}%</td>
                      <td>{r.wind_speed} km/h</td>
                      <td className="cap">{r.description}</td>
                      <td>
                        <div className="acts">
                          <button className="btn btn-outline btn-sm" onClick={()=>startEdit(r)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>del(r.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pages>1&&(
              <div className="pager">
                <button className="btn btn-outline btn-sm" onClick={()=>setPage(p=>p-1)} disabled={page===1}>‹ Prev</button>
                <span>Page {page} of {pages}</span>
                <button className="btn btn-outline btn-sm" onClick={()=>setPage(p=>p+1)} disabled={page===pages}>Next ›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
