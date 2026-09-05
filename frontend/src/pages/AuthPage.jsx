import { useState } from "react";
import apiClient from "../services/api";
import "../styles/auth.css";

function AuthPage({ onLoginSuccess }) {
  // 'login' | 'register' | 'forgot'
  const [authMode, setAuthMode] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Admin");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      if (authMode === "login") {
        const res = await apiClient.post("/auth/login", { email, password });
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        if (onLoginSuccess) onLoginSuccess(res.data.user);
      } else if (authMode === "register") {
        const res = await apiClient.post("/auth/register", { name, email, password, role });
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        if (onLoginSuccess) onLoginSuccess(res.data.user);
      } else if (authMode === "forgot") {
        if (password !== confirmPassword) {
          setError("Passwords do not match. Please re-enter.");
          setLoading(false);
          return;
        }

        const res = await apiClient.post("/auth/reset-password", {
          email,
          new_password: password,
        });

        setSuccessMessage(res.data.message);
        setPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setAuthMode("login");
          setSuccessMessage("Password reset successful. Please sign in.");
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Action failed. Please verify your details.");
    } finally {
      setLoading(false);
    }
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
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo-icon">▤</div>
          <h2>DocIntel</h2>
          <p>
            {authMode === "forgot"
              ? "Reset Your Account Password"
              : "AI-Powered Document Intelligence & Version Platform"}
          </p>
        </div>

        {authMode !== "forgot" && (
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${authMode === "login" ? "active" : ""}`}
              onClick={() => {
                setAuthMode("login");
                setError("");
                setSuccessMessage("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${authMode === "register" ? "active" : ""}`}
              onClick={() => {
                setAuthMode("register");
                setError("");
                setSuccessMessage("");
              }}
            >
              Create Account
            </button>
          </div>
        )}

        {error && <div className="upload-message error" style={{ margin: "0 0 16px" }}>{error}</div>}
        {successMessage && <div className="upload-message success" style={{ margin: "0 0 16px" }}>✓ {successMessage}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {authMode === "register" && (
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="e.g. Rhithika Raajkumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label>{authMode === "forgot" ? "New Password" : "Password"}</label>
              {authMode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("forgot");
                    setError("");
                    setSuccessMessage("");
                  }}
                  style={{ background: "transparent", border: "none", color: "#5547e8", fontSize: "11.5px", cursor: "pointer", fontWeight: "600" }}
                >
                  Forgot password?
                </button>
              )}
            </div>

            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: "100%", paddingRight: "42px" }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "4px",
                }}
                title={showPassword ? "Hide Password" : "Show Password"}
              >
                {renderEyeIcon(showPassword)}
              </button>
            </div>
          </div>

          {authMode === "forgot" && (
            <div className="auth-field">
              <label>Confirm New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {authMode === "register" && (
            <div className="auth-field">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Admin">Administrator</option>
                <option value="Compliance Officer">Compliance Officer</option>
                <option value="Reviewer">Document Reviewer</option>
              </select>
            </div>
          )}

          <button type="submit" className="primary-button auth-submit-btn" disabled={loading}>
            {loading
              ? "Processing..."
              : authMode === "login"
              ? "Sign In to Platform"
              : authMode === "register"
              ? "Create Account"
              : "Reset Password"}
          </button>

          {authMode === "forgot" && (
            <button
              type="button"
              className="secondary-button"
              style={{ width: "100%", marginTop: "6px" }}
              onClick={() => {
                setAuthMode("login");
                setError("");
                setSuccessMessage("");
              }}
            >
              Back to Sign In
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default AuthPage;