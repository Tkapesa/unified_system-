import { NavLink, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SearchIcon from "@mui/icons-material/Search";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import SettingsIcon from "@mui/icons-material/Settings";
import ImageIcon from "@mui/icons-material/Image";
import ChatIcon from "@mui/icons-material/Chat";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import MovieIcon from "@mui/icons-material/Movie";
import KeyboardVoiceIcon from "@mui/icons-material/KeyboardVoice";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";

const ROUTE_META = {
  "/":        { label: "Dashboard" },
  "/image":   { label: "Image Generation" },
  "/chat":    { label: "Character Chat" },
  "/repo":    { label: "Repo Finder" },
  "/story":   { label: "Story Generation" },
  "/video":   { label: "Video Generation" },
  "/voice":   { label: "Voice to Text" },
  "/monitor": { label: "Monitoring" },
};

const NAV_ITEMS = [
  { to: "/",        end: true,  Icon: DashboardIcon,     label: "Dashboard" },
  { to: "/image",   end: false, Icon: ImageIcon,         label: "Image Generation" },
  { to: "/chat",    end: false, Icon: ChatIcon,          label: "Character Chat" },
  { to: "/repo",    end: false, Icon: Inventory2Icon,    label: "Repo Finder" },
  { to: "/story",   end: false, Icon: MenuBookIcon,      label: "Story Generation" },
  { to: "/video",   end: false, Icon: MovieIcon,         label: "Video Generation" },
  { to: "/voice",   end: false, Icon: KeyboardVoiceIcon, label: "Voice to Text" },
  { to: "/monitor", end: false, Icon: MonitorHeartIcon,  label: "Monitoring" },
];

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname] ?? ROUTE_META["/"];

  return (
    <div className="vscode-shell">
      {/* ── Activity Bar ── */}
      <aside className="activity-bar">
        <div className="activity-icon active" title="Explorer">
          <FolderOpenIcon sx={{ fontSize: 20 }} />
        </div>
        <div className="activity-icon" title="Search">
          <SearchIcon sx={{ fontSize: 20 }} />
        </div>
        <div className="activity-icon" title="Dashboard">
          <DashboardIcon sx={{ fontSize: 20 }} />
        </div>
        <div className="activity-icon" title="Settings" style={{ marginTop: "auto", marginBottom: 8 }}>
          <SettingsIcon sx={{ fontSize: 20 }} />
        </div>
      </aside>

      {/* ── Side Panel ── */}
      <aside className="side-panel">
        <div className="side-panel-brand">
          <span className="side-panel-brand-dot" />
          AI Orchestra
        </div>
        <div className="side-panel-header">Navigation</div>
        <nav className="side-nav">
          {NAV_ITEMS.map(({ to, end, Icon, label }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon className="nav-icon" sx={{ fontSize: 15 }} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* ── Workbench ── */}
      <main className="workbench">
        <div className="topbar">
          <div className="topbar-breadcrumb">
            <span>ai-orchestra</span>
            <span>›</span>
            <span>{meta.label}</span>
          </div>
        </div>

        <div className="editor-tabs">
          <div className="editor-tab active">
            <div className="editor-tab-dot" />
            {meta.label}
          </div>
        </div>

        <div className="editor-panel">{children}</div>

        <footer className="status-bar">
          <span>⎇ main</span>
          <span>AI Orchestra</span>
          <span className="status-bar-right">
            <span>UTF-8</span>
            <span>JSX</span>
          </span>
        </footer>
      </main>
    </div>
  );
}
