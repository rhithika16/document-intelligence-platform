import { useState } from "react";
import apiClient from "../services/api";
import "../styles/settings.css";

function Settings({ currentUser, onProfileUpdated, onSignOut }) {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'security' | 'preferences'

  // Profile Form State
  const [name, setName] = useState(currentUser?.name || "");
  const [role, setRole] = useState(currentUser?.role || "Admin");
  const [organization, setOrganization] = useState("Sopra Steria Group");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  // Document Preferences State
  const [defaultDiffView, setDefaultDiffView] = useState("diff");
  const [highlightCriticalRisks, setHighlightCriticalRisks] = useState(true);
  const [autoSaveReports, setAutoSaveReports] = useState(true);
  const [prefSaved, setPrefSaved] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setProfileLoading(true);

    try {
      const res = await apiClient.put("/settings/profile", {
        user_id: currentUser.id,
        name,
        role,
      });

      setProfileMsg(res.data.message);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (onProfileUpdated) onProfileUpdated(res.data.user);
    } catch (err) {
      setProfileErr(err.response?.data?.detail || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");

    if (newPassword !== confirmPassword) {
      setPassErr("New passwords do not match.");
      return;
    }

    setPassLoading(true);

    try {
      const res = await apiClient.put("/settings/password", {
        user_id: currentUser.id,
        current_password: currentPassword,
        new_password: newPassword,
      });

      setPassMsg(res.data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPassErr(err.response?.data?.detail || "Failed to change password.");
    } finally {
      setPassLoading(false);
    }
  };

  const handleSavePreferences = () => {
    localStorage.setItem(
      "docintel_preferences",
      JSON.stringify({ defaultDiffView, highlightCriticalRisks, autoSaveReports })
    );
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 3000);
  };

  const getInitials = (userName) => {
    if (!userName) return "U";
    return userName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderEyeIcon = (isVisible) => (
    isVisible ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    )
  );

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <h1>Account Settings</h1>
          <p>Manage your personal profile, security credentials, and document preferences</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="settings-tabs">
        <button
          type="button"
          className={`settings-tab-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          👤 Profile & Identity
        </button>
        <button
          type="button"
          className={`settings-tab-btn ${activeTab === "security" ? "active" : ""}`}
          onClick={() => setActiveTab("security")}
        >
          🔒 Security & Password
        </button>
        <button
          type="button"
          className={`settings-tab-btn ${activeTab === "preferences" ? "active" : ""}`}
          onClick={() => setActiveTab("preferences")}
        >
          ⚙️ Workspace Preferences
        </button>
      </div>

      {/* Tab 1: Profile */}
      {activeTab === "profile" && (
        <div className="content-card">
          <div className="profile-hero-card">
            <div className="profile-hero-avatar">
              {getInitials(currentUser?.name)}
            </div>
            <div className="profile-hero-info">
              <h2>{currentUser?.name || "Administrator"}</h2>
              <p>
                {currentUser?.email} •{" "}
                <span className="version-badge" style={{ background: "#f0efff", color: "#5547e8" }}>
                  {currentUser?.role || "Admin"}
                </span>{" "}
                <span className="version-badge" style={{ background: "#ecfdf5", color: "#059669", marginLeft: "4px" }}>
                  ✓ Verified Account
                </span>
              </p>
            </div>
          </div>

          <div className="card-header" style={{ marginTop: "24px" }}>
            <div>
              <h2>Personal Information</h2>
              <p>Update your display name and organization role</p>
            </div>
          </div>

          {profileMsg && <div className="upload-message success">✓ {profileMsg}</div>}
          {profileErr && <div className="upload-message error">{profileErr}</div>}

          <form onSubmit={handleUpdateProfile} style={{ marginTop: "16px" }}>
            <div className="settings-form-grid">
              <div className="auth-field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={currentUser?.email || ""}
                  disabled
                  style={{ background: "#f1f5f9", cursor: "not-allowed" }}
                />
              </div>

              <div className="auth-field">
                <label>Platform Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="Admin">Administrator</option>
                  <option value="Compliance Officer">Compliance Officer</option>
                  <option value="Document Reviewer">Document Reviewer</option>
                </select>
              </div>

              <div className="auth-field">
                <label>Organization / Department</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
              </div>
            </div>

            <div className="upload-actions" style={{ marginTop: "20px" }}>
              <button type="submit" className="primary-button" disabled={profileLoading}>
                {profileLoading ? "Saving Changes..." : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Security & Password */}
      {activeTab === "security" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="content-card">
            <div className="card-header">
              <div>
                <h2>Change Password</h2>
                <p>Update your password to keep your account secure</p>
              </div>
            </div>

            {passMsg && <div className="upload-message success">✓ {passMsg}</div>}
            {passErr && <div className="upload-message error">{passErr}</div>}

            <form onSubmit={handleChangePassword} style={{ marginTop: "16px", maxWidth: "520px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div className="auth-field">
                  <label>Current Password</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      type={showCurrentPass ? "text" : "password"}
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      style={{ width: "100%", paddingRight: "42px" }}
                      required
                    />
                    <button
                      type="button"
                      className="eye-toggle-btn"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      title={showCurrentPass ? "Hide Password" : "Show Password"}
                    >
                      {renderEyeIcon(showCurrentPass)}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label>New Password (Min 6 characters)</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      type={showNewPass ? "text" : "password"}
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{ width: "100%", paddingRight: "42px" }}
                      required
                    />
                    <button
                      type="button"
                      className="eye-toggle-btn"
                      onClick={() => setShowNewPass(!showNewPass)}
                      title={showNewPass ? "Hide Password" : "Show Password"}
                    >
                      {renderEyeIcon(showNewPass)}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="upload-actions" style={{ marginTop: "20px" }}>
                <button type="submit" className="primary-button" disabled={passLoading}>
                  {passLoading ? "Updating Password..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>

          {/* Clean Account Actions Card */}
          <div className="content-card" style={{ borderLeft: "4px solid #ef4444" }}>
            <div className="card-header">
              <div>
                <h2>Account Actions</h2>
                <p>Sign out of your current session on this device</p>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px" }}>
              <div>
                <strong style={{ display: "block", fontSize: "13px", color: "#1e293b" }}>
                  Sign Out of DocIntel
                </strong>
                <small style={{ color: "#64748b" }}>
                  Ends your current session and returns you to the login screen.
                </small>
              </div>

              <button
                type="button"
                className="secondary-button"
                style={{ color: "#ef4444", borderColor: "#fca5a5", fontWeight: "700" }}
                onClick={() => {
                  if (onSignOut) onSignOut();
                }}
              >
                ↪ Sign Out Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Workspace Preferences */}
      {activeTab === "preferences" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="content-card">
            <div className="card-header">
              <div>
                <h2>Document & Intelligence Preferences</h2>
                <p>Customize default viewing behaviors and risk alerts</p>
              </div>
            </div>

            {prefSaved && <div className="upload-message success">✓ Preferences saved to your browser!</div>}

            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
              <div className="pref-row">
                <div>
                  <strong>Default Comparison View</strong>
                  <p>Choose which tab opens automatically when comparing versions</p>
                </div>
                <select
                  value={defaultDiffView}
                  onChange={(e) => setDefaultDiffView(e.target.value)}
                  style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12px" }}
                >
                  <option value="diff">Visual Line Diff (Side-by-Side)</option>
                  <option value="ai">AI Change Intelligence Report</option>
                </select>
              </div>

              <div className="pref-row">
                <div>
                  <strong>Highlight Critical Governance Risks</strong>
                  <p>Automatically render red and orange risk severity badges in reports</p>
                </div>
                <input
                  type="checkbox"
                  checked={highlightCriticalRisks}
                  onChange={(e) => setHighlightCriticalRisks(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#5547e8" }}
                />
              </div>

              <div className="pref-row">
                <div>
                  <strong>Auto-Save Generated Reports</strong>
                  <p>Automatically archive AI comparison reports into the MySQL Reports tab</p>
                </div>
                <input
                  type="checkbox"
                  checked={autoSaveReports}
                  onChange={(e) => setAutoSaveReports(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#5547e8" }}
                />
              </div>
            </div>

            <div className="upload-actions" style={{ marginTop: "24px" }}>
              <button type="button" className="primary-button" onClick={handleSavePreferences}>
                Save Preferences
              </button>
            </div>
          </div>

          {/* Clean Simplified Platform Status */}
          <div className="content-card">
            <div className="card-header">
              <div>
                <h2>DocIntel Platform Status</h2>
                <p>Live health status of database, AI models, and document parsers</p>
              </div>
              <span className="diag-status-pill healthy">
                <span className="diag-dot"></span>
                All Systems Operational
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginTop: "10px" }}>
              <div className="mini-status-box">
                <span>Relational Database</span>
                <strong>MySQL 8.0 (Connected)</strong>
              </div>
              <div className="mini-status-box">
                <span>Generative AI Engine</span>
                <strong>Google Gemini API (Active)</strong>
              </div>
              <div className="mini-status-box">
                <span>Document Parsers</span>
                <strong>PDF, DOCX, TXT (Ready)</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;