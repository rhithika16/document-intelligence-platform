import { useState, useEffect } from "react";
import apiClient from "../services/api";
import MarkdownReport from "../components/MarkdownReport";

function Reports({ searchQuery = "" }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [filterType, setFilterType] = useState("All");

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/reports/list");
      setReports(res.data.reports || []);
    } catch (err) {
      console.error("Fetch reports error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDeleteReport = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      await apiClient.delete(`/reports/${id}`);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (selectedReport?.id === id) setSelectedReport(null);
    } catch (err) {
      console.error("Delete report error:", err);
    }
  };

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.document_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === "All" || r.report_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="reports-page">
      <div className="page-heading">
        <div>
          <h1>Saved Intelligence Reports</h1>
          <p>Export, review, and archive audit-ready document comparisons and AI reports</p>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header">
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Filter by Type:</span>
            {["All", "Single Analysis", "Version Diff", "Evolution Timeline"].map((t) => (
              <button
                key={t}
                type="button"
                className={`secondary-button ${filterType === t ? "active" : ""}`}
                style={{
                  padding: "5px 12px",
                  fontSize: "11px",
                  background: filterType === t ? "#eeecff" : "#ffffff",
                  color: filterType === t ? "#5547e8" : "#64748b",
                  borderColor: filterType === t ? "#5547e8" : "#cbd5e1",
                }}
                onClick={() => setFilterType(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <span className="file-count">{filteredReports.length} Saved Reports</span>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading saved reports...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">▥</div>
            <h3>No reports saved yet</h3>
            <p>
              When you generate an AI Analysis or Comparison, click <strong>"💾 Save Report"</strong> to archive it here.
            </p>
          </div>
        ) : (
          <div className="document-table-wrapper">
            <table className="document-table">
              <thead>
                <tr>
                  <th>Report Title</th>
                  <th>Document Target</th>
                  <th>Type</th>
                  <th>Saved Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((r) => (
                  <tr key={r.id} style={{ cursor: "pointer" }} onClick={() => setSelectedReport(r)}>
                    <td>
                      <div className="table-file">
                        <div className="small-file-icon">▥</div>
                        <div className="table-file-details">
                          <strong style={{ fontSize: "12px", color: "#1e293b" }}>{r.title}</strong>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: "11px", color: "#475569" }}>{r.document_name}</span>
                    </td>
                    <td>
                      <span className="version-badge" style={{ background: "#f0efff", color: "#5547e8" }}>
                        {r.report_type}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: "11px", color: "#64748b" }}>
                        {new Date(r.created_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="view-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedReport(r);
                          }}
                        >
                          View & Export
                        </button>
                        <button
                          type="button"
                          className="view-button"
                          style={{ color: "#ef4444" }}
                          onClick={(e) => handleDeleteReport(r.id, e)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Modal */}
      {selectedReport && (
        <div className="modal-backdrop" onClick={() => setSelectedReport(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{selectedReport.title}</h3>
                <small style={{ color: "#64748b" }}>
                  Archived on {new Date(selectedReport.created_at).toLocaleString()}
                </small>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedReport(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <MarkdownReport
                content={selectedReport.content}
                title={selectedReport.title}
                subtitle={`Report Type: ${selectedReport.report_type}`}
                reportType={selectedReport.report_type}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;