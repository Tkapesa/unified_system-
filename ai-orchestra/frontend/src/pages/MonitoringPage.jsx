import { useState, useEffect, useCallback } from "react";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import RefreshIcon from "@mui/icons-material/Refresh";
import TuneIcon from "@mui/icons-material/Tune";

const SERVICES = [
  { key: "voice",   label: "Voice Service",   port: 8001, color: "#0891b2" },
  { key: "image",   label: "Image Service",   port: 8003, color: "#7c3aed" },
  { key: "chat",    label: "Chat Service",    port: 8004, color: "#0078d4" },
  { key: "story",   label: "Story Service",   port: 8005, color: "#d97706" },
  { key: "repo",    label: "Repo Service",    port: 8006, color: "#059669" },
  { key: "video",   label: "Video Service",   port: 8007, color: "#db2777" },
  { key: "monitor", label: "Monitoring",      port: 8009, color: "#388a34" },
];

async function pingService(port) {
  const t0 = Date.now();
  try {
    const res = await fetch(`http://localhost:${port}/health`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) return { status: "online", ms: Date.now() - t0 };
    return { status: "error", ms: Date.now() - t0 };
  } catch {
    return { status: "offline", ms: null };
  }
}

export default function MonitoringPage() {
  const [health, setHealth] = useState({});
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);
  const [clock, setClock] = useState(new Date());

  const check = useCallback(async () => {
    setLoading(true);
    const results = await Promise.all(SERVICES.map((s) => pingService(s.port).then((r) => [s.key, r])));
    setHealth(Object.fromEntries(results));
    setLastChecked(new Date().toLocaleTimeString());
    setLoading(false);
  }, []);

  useEffect(() => { check(); }, [check]);
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const onlineCount = SERVICES.filter((s) => health[s.key]?.status === "online").length;

  const heroStyle = {
    "--ph-bg": "#f0fdf4",
    "--ph-border": "#bbf7d0",
    "--ph-color": "#388a34",
    "--ph-glow": "rgba(56,138,52,0.08)",
  };

  return (
    <div style={heroStyle}>
      {/* ══ HERO ══ */}
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <MonitorHeartIcon sx={{ fontSize: 13 }} />
          System Monitor
        </div>
        <h1 className="ph-title">Live Service Health</h1>
        <p className="ph-sub">
          Real-time status of all AI Orchestra microservices — polled directly from the browser.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#388a34" }} />
            {onlineCount} / {SERVICES.length} online
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            {clock.toLocaleTimeString()}
          </span>
          <button
            className="btn btn-secondary"
            onClick={check}
            disabled={loading}
            style={{ fontSize: 12, padding: "4px 12px" }}
          >
            <RefreshIcon sx={{ fontSize: 13, animation: loading ? "spin 0.65s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>
      </div>

      {/* ══ Summary bar ══ */}
      <div className="monitor-summary">
        <div className="monitor-stat">
          <div style={{ fontSize: 26, fontWeight: 800, color: onlineCount === SERVICES.length ? "#16a34a" : "#dc2626" }}>
            {onlineCount}
          </div>
          <div>Online</div>
        </div>
        <div className="monitor-stat">
          <div style={{ fontSize: 26, fontWeight: 800, color: "#9bb3cf" }}>{SERVICES.length}</div>
          <div>Total</div>
        </div>
        <div className="monitor-stat">
          <div style={{ fontSize: 26, fontWeight: 800, color: SERVICES.length - onlineCount > 0 ? "#dc2626" : "#b7c9dd" }}>
            {SERVICES.length - onlineCount}
          </div>
          <div>Offline</div>
        </div>
        {lastChecked && (
          <div className="monitor-stat" style={{ marginLeft: "auto" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#9bb3cf" }}>{lastChecked}</div>
            <div>Last checked</div>
          </div>
        )}
      </div>

      {/* ══ Cards ══ */}
      <div className="dash-grid" style={{ marginTop: 16 }}>
        {SERVICES.map((svc) => {
          const h = health[svc.key];
          const isOnline = h?.status === "online";
          const isChecking = !h;
          return (
            <div
              key={svc.key}
              className="mcard"
              style={{ "--mcard-color": svc.color }}
            >
              <div className="mcard-bar" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <span style={{ fontWeight: 700, fontSize: 13.5, color: "#dbe8f5" }}>{svc.label}</span>
                <span
                  className={`mcard-badge ${isChecking ? "checking" : isOnline ? "up" : "down"}`}
                >
                  {isChecking ? "…" : isOnline ? "online" : "offline"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                {isChecking
                  ? <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
                  : isOnline
                    ? <CheckCircleIcon sx={{ fontSize: 14, color: "#16a34a" }} />
                    : <ErrorIcon sx={{ fontSize: 14, color: "#dc2626" }} />}
                <span style={{ fontSize: 12, color: "#9bb3cf" }}>
                  {isChecking ? "Checking…" : isOnline ? `${h.ms}ms response` : "Not reachable"}
                </span>
              </div>
              <div style={{ fontSize: 11.5, color: "#b7c9dd", fontFamily: "monospace" }}>
                localhost:{svc.port}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
