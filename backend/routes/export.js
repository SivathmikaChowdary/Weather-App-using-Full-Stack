const router  = require("express").Router();
const db      = require("../db/database");
const PDFDoc  = require("pdfkit");

function all() {
  return db.prepare("SELECT * FROM weather_records ORDER BY created_at DESC").all();
}

// ── JSON ──────────────────────────────────────────────────
router.get("/json", (_, res) => {
  const records = all();
  res.setHeader("Content-Disposition", "attachment; filename=weather_records.json");
  res.setHeader("Content-Type", "application/json");
  res.json({ exported_at: new Date().toISOString(), count: records.length, records });
});

// ── CSV ───────────────────────────────────────────────────
router.get("/csv", (_, res) => {
  try {
    const records = all();
    const fields = ["id","location","latitude","longitude","start_date","end_date",
                    "temperature_min","temperature_max","temperature_avg",
                    "humidity","wind_speed","description","notes","created_at"];
    const header = fields.join(",");
    const rows = records.map(r =>
      fields.map(f => {
        const val = r[f] ?? "";
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(",")
    );
    const csv = [header, ...rows].join("\n");
    res.setHeader("Content-Disposition", "attachment; filename=weather_records.csv");
    res.setHeader("Content-Type", "text/csv");
    res.send(csv);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── XML ───────────────────────────────────────────────────
router.get("/xml", (_, res) => {
  try {
    const records = all();
    const escape = s => String(s ?? "")
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<WeatherRecords>\n';
    records.forEach(r => {
      xml += "  <record>\n";
      Object.entries(r).forEach(([k, v]) => {
        if (k !== "raw_data") xml += `    <${k}>${escape(v)}</${k}>\n`;
      });
      xml += "  </record>\n";
    });
    xml += "</WeatherRecords>";
    res.setHeader("Content-Disposition", "attachment; filename=weather_records.xml");
    res.setHeader("Content-Type", "application/xml");
    res.send(xml);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Markdown ──────────────────────────────────────────────
router.get("/markdown", (_, res) => {
  try {
    const records = all();
    let md = `# Weather Records\n\n`;
    md += `**Exported:** ${new Date().toLocaleString()}  \n`;
    md += `**Total Records:** ${records.length}\n\n`;
    md += `| ID | Location | Start | End | Avg Temp | Humidity | Wind | Condition |\n`;
    md += `|----|----------|-------|-----|----------|----------|------|-----------|\n`;
    records.forEach(r => {
      md += `| ${r.id} | ${r.location} | ${r.start_date} | ${r.end_date} | ${r.temperature_avg ?? "N/A"}°C | ${r.humidity ?? "N/A"}% | ${r.wind_speed ?? "N/A"} km/h | ${r.description ?? ""} |\n`;
    });
    res.setHeader("Content-Disposition", "attachment; filename=weather_records.md");
    res.setHeader("Content-Type", "text/markdown");
    res.send(md);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── PDF ───────────────────────────────────────────────────
router.get("/pdf", (_, res) => {
  try {
    const records = all();
    const doc = new PDFDoc({ margin: 40, size: "A4" });
    res.setHeader("Content-Disposition", "attachment; filename=weather_records.pdf");
    res.setHeader("Content-Type", "application/pdf");
    doc.pipe(res);

    // Title
    doc.fontSize(22).fillColor("#1a73e8")
       .text("WeatherScope — Records Report", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor("#555")
       .text(`Generated: ${new Date().toLocaleString()}  |  Total: ${records.length} records`, { align: "center" });
    doc.moveDown(1);

    if (!records.length) {
      doc.fontSize(13).fillColor("#cc0000").text("No records found.", { align: "center" });
    } else {
      records.forEach((r, i) => {
        if (i > 0 && doc.y > 680) doc.addPage();
        doc.moveDown(0.3);
        doc.fontSize(12).fillColor("#1a73e8").font("Helvetica-Bold")
           .text(`#${r.id}  ${r.location}`);
        doc.fontSize(9).fillColor("#333").font("Helvetica")
           .text(`Date Range : ${r.start_date}  →  ${r.end_date}`)
           .text(`Temperature: Min ${r.temperature_min ?? "N/A"}°C  |  Max ${r.temperature_max ?? "N/A"}°C  |  Avg ${r.temperature_avg ?? "N/A"}°C`)
           .text(`Humidity   : ${r.humidity ?? "N/A"}%   |   Wind: ${r.wind_speed ?? "N/A"} km/h   |   ${r.description ?? ""}`)
           .text(`Saved on   : ${r.created_at}`);
        doc.moveTo(40, doc.y + 4).lineTo(555, doc.y + 4).strokeColor("#e0e0e0").stroke();
        doc.moveDown(0.5);
      });
    }
    doc.end();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

module.exports = router;
