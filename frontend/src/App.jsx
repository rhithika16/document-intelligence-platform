import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import DocumentUpload from "./pages/DocumentUpload";
import CompareVersions from "./pages/CompareVersions";
import Reports from "./pages/Reports";
import AIChat from "./pages/AIChat";
import Settings from "./pages/Settings";
import AuthPage from "./pages/AuthPage";
import apiClient from "./services/api";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const getPageFromHash = () => {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (hash === "documents") return "Documents";
    if (hash === "compare" || hash === "compare-versions") return "Compare Versions";
    if (hash === "reports") return "Reports";
    if (hash === "chat" || hash === "ai-chat") return "AI Chat";
    if (hash === "settings") return "Settings";
    return "Dashboard";
  };

  const [activePage, setActivePage] = useState(getPageFromHash());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedComparisonData, setSelectedComparisonData] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handlePageChange = (pageName) => {
    setActivePage(pageName);
    const hashName = pageName.toLowerCase().replace(/\s+/g, "-");
    window.location.hash = hashName;
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const res = await apiClient.get("/auth/me");
        setCurrentUser(res.data);
      } catch (err) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    handlePageChange("Dashboard");
  };

  // Foolproof Sign Out: clears storage, removes token, and redirects to Login
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete apiClient.defaults.headers.common["Authorization"];
    setCurrentUser(null);
    setSelectedComparisonData(null);
    setSearchQuery("");
    window.location.hash = "auth";
  };

  const handleNavigateToComparison = (comparisonData) => {
    setSelectedComparisonData(comparisonData);
    handlePageChange("Compare Versions");
  };

  const handleProfileUpdated = (updatedUser) => {
    setCurrentUser(updatedUser);
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (authChecking) {
    return (
      <div className="auth-wrapper">
        <p style={{ color: "#64748b", fontSize: "14px" }}>Verifying session...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "Documents", icon: "▤" },
    { name: "Compare Versions", icon: "⇄" },
    { name: "Reports", icon: "▥" },
    { name: "AI Chat", icon: "▢" },
    { name: "Settings", icon: "⚙" },
  ];

  const renderPage = () => {
    if (activePage === "Dashboard") {
      return (
        <Dashboard
          currentUser={currentUser}
          searchQuery={searchQuery}
          onNavigate={(page) => handlePageChange(page)}
        />
      );
    }

    if (activePage === "Documents") {
      return (
        <DocumentUpload
          searchQuery={searchQuery}
          onNavigateToComparison={handleNavigateToComparison}
        />
      );
    }

    if (activePage === "Compare Versions") {
      return (
        <CompareVersions
          preLoadedComparison={selectedComparisonData}
        />
      );
    }

    if (activePage === "Reports") {
      return (
        <Reports
          searchQuery={searchQuery}
        />
      );
    }

    if (activePage === "AI Chat") {
      return (
        <AIChat
          currentUser={currentUser}
        />
      );
    }

    if (activePage === "Settings") {
      return (
        <Settings
          currentUser={currentUser}
          onProfileUpdated={handleProfileUpdated}
          onSignOut={handleSignOut}
        />
      );
    }

    return null;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">▤</div>
          <div>
            <h2>DocIntel</h2>
            <span>AI Document Platform</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => {
                if (item.name !== "Compare Versions") {
                  setSelectedComparisonData(null);
                }
                handlePageChange(item.name);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <button className="sign-out" onClick={handleSignOut} title="Sign Out">
          <span>↪</span>
          Sign Out
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search documents, versions, or saved reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#94a3b8" }}
              >
                ✕
              </button>
            )}
          </div>

          <div className="topbar-actions">
            <button className="notification-button">
              ♧
              <span className="notification-dot"></span>
            </button>

            <div
              className="profile"
              onClick={() => handlePageChange("Settings")}
              style={{ cursor: "pointer" }}
              title="Open Settings"
            >
              <div className="profile-avatar">{getInitials(currentUser.name)}</div>
              <div className="profile-info">
                <span>{currentUser.name}</span>
                <small>{currentUser.role || "Admin"}</small>
              </div>
              <span className="profile-arrow">⌄</span>
            </div>
          </div>
        </header>

        <section className="page-content">{renderPage()}</section>
      </main>
    </div>
  );
}
export default App;