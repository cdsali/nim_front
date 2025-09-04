import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [rows, setRows] = useState([]);
  const [edited, setEdited] = useState({});
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    axios.get("http://localhost:5000/api/rows")
      .then(res => setRows(res.data))
      .catch(err => console.error("Error loading rows:", err));
  }, []);

  const handleChange = (originalUrl, field, value) => {
    setEdited(prev => ({
      ...prev,
      [originalUrl]: {
        ...prev[originalUrl],
        [field]: value
      }
    }));
  };

  const handleViewPdf = (row) => {
    const url = edited[row.url]?.urlEdited || row.url;
    setPdfUrl(`http://localhost:5000/api/merge-pdf?url=${encodeURIComponent(url)}`);
  };

  const handleSave = (row) => {
    const e = edited[row.url] || {};
    const payload = {
      url: e.urlEdited ?? row.url,
      code: row.code,
      nom: e.nom ?? row.nom ?? "",
      prenom: e.prenom ?? row.prenom ?? "",
      nin: e.nin ?? row.nim ?? ""
    };

    axios.post("http://localhost:5000/api/update", payload)
      .then(() => {
        alert("✅ Saved!");
        setEdited(prev => {
          const updated = { ...prev };
          delete updated[row.url];
          return updated;
        });
        setRows(prev => prev.filter(r => r.code !== row.code));
      })
      .catch(err => {
        alert("❌ Failed to save.");
        console.error(err);
      });
  };

  const closePdf = () => setPdfUrl("");

  return (
    <div style={{ padding: "20px" }}>
      <h2>📄 Excel + PDF Editor</h2>

      {pdfUrl && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          backgroundColor: "rgba(0,0,0,0.7)", display: "flex",
          justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
          <div style={{
            position: "relative", background: "#fff", padding: "8px",
            width: "80%", height: "90%", borderRadius: "6px"
          }}>
            <button onClick={closePdf} style={{
              position: "absolute", top: "10px", right: "10px",
              backgroundColor: "#f50057", color: "#fff", border: "none",
              padding: "6px 10px", cursor: "pointer", borderRadius: "4px"
            }}>Close ✖</button>
            <iframe
              src={pdfUrl}
              title="PDF Viewer"
              width="100%"
              height="100%"
              style={{ border: "none" }}
            />
          </div>
        </div>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse" }} border="1" cellPadding="8">
        <thead>
          <tr>
          
            <th>Code</th>
            <th>URL (editable)</th>
            <th>NIN</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>PDF</th>
            <th>Save</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row, idx) => {
            const e = edited[row.url] || {};
            return (
              <tr key={idx}>
              
                <td>{row.code}</td>
                <td>
                  <input
                    type="text"
                    style={{ width: "100%" }}
                    value={e.urlEdited ?? row.url}
                    onChange={evt => handleChange(row.url, "urlEdited", evt.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={e.nin ?? row.nim ?? ""}
                    onChange={evt => handleChange(row.url, "nin", evt.target.value)}
                    placeholder="NIN"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={e.nom ?? row.nom ?? ""}
                    onChange={evt => handleChange(row.url, "nom", evt.target.value)}
                    placeholder="Nom"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={e.prenom ?? row.prenom ?? ""}
                    onChange={evt => handleChange(row.url, "prenom", evt.target.value)}
                    placeholder="Prénom"
                  />
                </td>
                <td>
                  <button onClick={() => handleViewPdf(row)}>View PDF</button>
                </td>
                <td>
                  <button onClick={() => handleSave(row)}>Save</button>
                </td>
              </tr>
            );
          }) : (
            <tr>
              <td colSpan="8" style={{ textAlign: "center", padding: "20px" }}>
                All rows saved or no data available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
