import axios from "axios";
const api = axios.create({ baseURL: "/api" });

export const getCurrentWeather  = (location) => api.get("/weather/current",  { params: { location } }).then(r=>r.data);
export const getForecast         = (location) => api.get("/weather/forecast", { params: { location } }).then(r=>r.data);
export const getHistoryWeather   = (location, start_date, end_date) => api.get("/weather/history", { params: { location, start_date, end_date } }).then(r=>r.data);

export const createRecord = (data) => api.post("/records", data).then(r=>r.data);
export const getRecords   = (params={}) => api.get("/records", { params }).then(r=>r.data);
export const updateRecord = (id, data) => api.put(`/records/${id}`, data).then(r=>r.data);
export const deleteRecord = (id) => api.delete(`/records/${id}`).then(r=>r.data);

export const getYouTubeVideos = (location) => api.get("/youtube", { params: { location } }).then(r=>r.data);

export const EXPORT_URLS = {
  json:     "/api/export/json",
  csv:      "/api/export/csv",
  xml:      "/api/export/xml",
  markdown: "/api/export/markdown",
  pdf:      "/api/export/pdf"
};
