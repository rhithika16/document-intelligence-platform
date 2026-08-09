// import DocumentUpload from "./pages/DocumentUpload";

// function App() {
//   return (
//     <div>
//       <DocumentUpload />
//     </div>
//   );
// }

// export default App;

import { useState } from "react";
import DocumentUpload from "./pages/DocumentUpload";

function App() {
  const [activePage, setActivePage] = useState("Documents");

  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "Projects", icon: "▱" },
    { name: "Documents", icon: "▤" },
    { name: "Compare Versions", icon: "⇄" },
    { name: "AI Chat", icon: "▢" },
    { name: "Reports", icon: "▥" },
    { name: "Settings", icon: "⚙" },
  ];

  const renderPage = () => {
    if (activePage === "Documents") {
      return <DocumentUpload />;
    }

    return (
      <div className="coming-soon">
        <div className="coming-soon-card">
          <span>Coming next</span>
          <h2>{activePage}</h2>
          <p>
            This module will be implemented after the document workflow is
            completed.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="app-shell">

      {/* Sidebar */}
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
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}

        </nav>

        <button className="sign-out">
          <span>↪</span>
          Sign Out
        </button>

      </aside>

      {/* Main area */}
      <main className="main-area">

        {/* Top bar */}
        <header className="topbar">

          <div className="topbar-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search documents..."
            />
          </div>

          <div className="topbar-actions">

            <button className="notification-button">
              ♧
              <span className="notification-dot"></span>
            </button>

            <div className="profile">
              <div className="profile-avatar">RR</div>

              <div className="profile-info">
                <span>Rhithika R.</span>
                <small>Admin</small>
              </div>

              <span className="profile-arrow">⌄</span>
            </div>

          </div>

        </header>

        {/* Page */}
        <section className="page-content">
          {renderPage()}
        </section>

      </main>

    </div>
  );
}

export default App;