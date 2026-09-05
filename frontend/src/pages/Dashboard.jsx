import { useState, useEffect } from "react";
import apiClient from "../services/api";
import "../styles/dashboard.css";

function Dashboard({ currentUser, onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get("/dashboard/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Dashboard stats error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const metrics = stats?.metrics;

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <div className="dashboard-banner">
        <h1>Welcome back, {currentUser?.name || "Administrator"} 👋</h1>
        <p>Enterprise AI Document Intelligence & Version Comparison Summary</p>
      </div>

      {/* KPI Metric Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-box purple">▤</div>
          <div className="kpi-details">
            <span>Document Groups</span>
            <strong>{loading ? "..." : metrics?.total_groups ?? 0}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box blue">📄</div>
          <div className="kpi-details">
            <span>Versions Stored</span>
            <strong>{loading ? "..." : metrics?.total_versions ?? 0}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box emerald">🖼️</div>
          <div className="kpi-details">
            <span>Visual Assets (Images)</span>
            <strong>{loading ? "..." : metrics?.total_images ?? 0}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box amber">📊</div>
          <div className="kpi-details">
            <span>Words Ingested</span>
            <strong>{loading ? "..." : (metrics?.total_words ?? 0).toLocaleString()}</strong>
          </div>
        </div>
      </div>

      {/* Quick Actions Launchpad */}
      <div className="quick-actions-grid">
        <div className="action-launch-card" onClick={() => onNavigate("Documents")}>
          <div className="action-info">
            <h4>+ Upload & Manage Versions</h4>
            <p>Upload batch files or append new iterations</p>
          </div>
          <div className="action-arrow">➔</div>
        </div>

        <div className="action-launch-card" onClick={() => onNavigate("Compare Versions")}>
          <div className="action-info">
            <h4>⇄ Version Comparison</h4>
            <p>Compare two versions side-by-side with AI</p>
          </div>
          <div className="action-arrow">➔</div>
        </div>

        <div className="action-launch-card" onClick={() => onNavigate("Documents")}>
          <div className="action-info">
            <h4>✦ AI Document Intelligence</h4>
            <p>Inspect extracted text, risks & summaries</p>
          </div>
          <div className="action-arrow">➔</div>
        </div>
      </div>

      {/* Two Column Section */}
      <div className="dashboard-columns">
        {/* Recent Version Activity Stream */}
        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Recent Version Activity</h2>
              <p>Live chronological stream of document lifecycle events</p>
            </div>
            <span className="file-count">{stats?.recent_activity?.length || 0} Recent</span>
          </div>

          {loading ? (
            <p style={{ color: "#94a3b8", fontSize: "12px" }}>Loading activity stream...</p>
          ) : stats?.recent_activity?.length === 0 ? (
            <div className="empty-state">
              <p>No document activity recorded yet.</p>
            </div>
          ) : (
            <div className="activity-list">
              {stats?.recent_activity?.map((item) => (
                <div key={item.version_id} className="activity-item">
                  <div className="activity-main">
                    <div className="activity-icon">▤</div>
                    <div className="activity-details">
                      <strong>
                        {item.group_name} · v{item.version_number}
                      </strong>
                      <small>
                        {item.file_name} • {item.word_count} words •{" "}
                        {item.has_images ? `🖼️ ${item.image_count} images` : "No images"}
                      </small>
                    </div>
                  </div>

                  <span className="version-badge" style={{ fontSize: "10px" }}>
                    {item.upload_time
                      ? new Date(item.upload_time).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Recently"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Format Distribution */}
        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Format Breakdown</h2>
              <p>Types of documents stored</p>
            </div>
          </div>

          <div className="format-pills">
            {stats?.distribution?.map((dist, i) => (
              <div key={i} className="format-pill-row">
                <strong>.{dist.ext} Files</strong>
                <span className="format-pill-badge">{dist.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;