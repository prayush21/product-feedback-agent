import { NavLink } from "react-router-dom";

interface SidebarProps {
  onLoadData: () => void;
  onAnalyze: () => void;
  loadingData: boolean;
  analyzing: boolean;
}

export function Sidebar({
  onLoadData,
  onAnalyze,
  loadingData,
  analyzing,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <span className="logo-text">Feedback Pulse</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-text">Dashboard</span>
        </NavLink>
        <NavLink
          to="/feedback"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <span className="nav-icon">💬</span>
          <span className="nav-text">All Feedback</span>
        </NavLink>
        <NavLink
          to="/insights"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <span className="nav-icon">💡</span>
          <span className="nav-text">Insights</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <span className="nav-icon">🔍</span>
          <span className="nav-text">Search</span>
        </NavLink>
        <NavLink
          to="/my-features"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <span className="nav-icon">📝</span>
          <span className="nav-text">My Feature-Specs</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button
          className="btn btn-secondary btn-sm"
          onClick={onLoadData}
          disabled={loadingData}
          style={{ width: "100%", justifyContent: "flex-start" }}
        >
          <span>{loadingData ? "⏳" : "📥"}</span>
          {loadingData ? "Loading..." : "Load Mock Data"}
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={onAnalyze}
          disabled={analyzing}
          style={{ width: "100%", justifyContent: "flex-start" }}
        >
          <span>{analyzing ? "⏳" : "🤖"}</span>
          {analyzing ? "Analyzing..." : "Run Analysis"}
        </button>
      </div>
    </aside>
  );
}
