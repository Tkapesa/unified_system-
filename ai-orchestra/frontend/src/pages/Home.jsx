import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import ImageIcon from "@mui/icons-material/Image";
import ChatIcon from "@mui/icons-material/Chat";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import MovieIcon from "@mui/icons-material/Movie";
import KeyboardVoiceIcon from "@mui/icons-material/KeyboardVoice";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";

/* ── Service registry ─────────────────────────────── */
const SERVICES = [
  {
    id: "image_service",
    to: "/image",
    port: 8003,
    icon: <ImageIcon sx={{ fontSize: 22 }} />,
    title: "Image Generation",
    desc: "Generate cinematic visuals from a text prompt using Stable Diffusion.",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.12)",
  },
  {
    id: "chat_service",
    to: "/chat",
    port: 8004,
    icon: <ChatIcon sx={{ fontSize: 22 }} />,
    title: "Character Chat",
    desc: "Converse with AI personas — musician, coder, storyteller, or assistant.",
    color: "#22d3ee",
    bg: "rgba(34,211,238,0.12)",
  },
  {
    id: "repo_service",
    to: "/repo",
    port: 8006,
    icon: <Inventory2Icon sx={{ fontSize: 22 }} />,
    title: "Repo Finder",
    desc: "Discover top GitHub repositories and Hugging Face models by topic.",
    color: "#34d399",
    bg: "rgba(52,211,153,0.12)",
  },
  {
    id: "story_service",
    to: "/story",
    port: 8005,
    icon: <MenuBookIcon sx={{ fontSize: 22 }} />,
    title: "Story Generation",
    desc: "Create short stories and creative narratives from a simple prompt.",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.12)",
  },
  {
    id: "video_service",
    to: "/video",
    port: 8007,
    icon: <MovieIcon sx={{ fontSize: 22 }} />,
    title: "Video Generation",
    desc: "Produce short AI-generated videos from text descriptions.",
    color: "#f472b6",
    bg: "rgba(244,114,182,0.12)",
  },
  {
    id: "voice_service",
    to: "/voice",
    port: 8001,
    icon: <KeyboardVoiceIcon sx={{ fontSize: 22 }} />,
    title: "Voice to Text",
    desc: "Transcribe audio files to text using Whisper speech recognition.",
    color: "#38bdf8",
    bg: "rgba(56,189,248,0.12)",
  },
  {
    id: "monitoring_service",
    to: "/monitor",
    port: 8009,
    icon: <MonitorHeartIcon sx={{ fontSize: 22 }} />,
    title: "Monitoring",
    desc: "Check the live health and status of all running microservices.",
    color: "#4ade80",
    bg: "rgba(74,222,128,0.12)",
  },
];

/* ── Ping one service ─────────────────────────────── */
async function pingService(port) {
  const start = performance.now();
  try {
    const res = await fetch(`http://localhost:${port}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    const ms = Math.round(performance.now() - start);
    return res.ok ? { status: "online", ms } : { status: "error", ms };
  } catch {
    return { status: "offline", ms: null };
  }
}

/* ── Polling hook ─────────────────────────────────── */
function useServiceHealth(intervalMs = 10000) {
  const [health, setHealth] = useState({});
  const [lastChecked, setLastChecked] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkAll = useCallback(async () => {
    setChecking(true);
    const results = await Promise.all(
      SERVICES.map(async (s) => [s.id, await pingService(s.port)])
    );
    setHealth(Object.fromEntries(results));
    setLastChecked(new Date());
    setChecking(false);
  }, []);

  useEffect(() => {
    checkAll();
    const id = setInterval(checkAll, intervalMs);
    return () => clearInterval(id);
  }, [checkAll, intervalMs]);

  return { health, lastChecked, checking, checkAll };
}

/* ── Animated status dot ──────────────────────────── */
function StatusDot({ status }) {
  const colors = { online: "#22c55e", offline: "#ef4444", error: "#f59e0b", checking: "#d1d5db" };
  return (
    <span
      className={`dash-dot${status === "online" ? " dash-dot-pulse" : ""}`}
      style={{ "--dot-clr": colors[status] ?? colors.checking }}
    />
  );
}

/* ── SVG health ring ──────────────────────────────── */
function HealthRing({ online, total }) {
  const pct = total === 0 ? 0 : Math.round((online / total) * 100);
  const r = 32;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const clr = pct === 100 ? "#22c55e" : pct >= 57 ? "#f59e0b" : "#ef4444";
  return (
    <div className="dash-ring-wrap">
      <svg width="92" height="92" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="46" cy="46" r={r} fill="none" stroke="#1a2e45" strokeWidth="7" />
        <circle
          cx="46" cy="46" r={r}
          fill="none"
          stroke={clr}
          strokeWidth="7"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div className="dash-ring-inner">
        <span className="dash-ring-pct" style={{ color: clr }}>{pct}%</span>
        <span className="dash-ring-sub">{online}/{total}</span>
      </div>
    </div>
  );
}

/* ── Dashboard ────────────────────────────────────── */
export default function Home() {
  const { health, lastChecked, checking, checkAll } = useServiceHealth();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const online = SERVICES.filter((s) => health[s.id]?.status === "online").length;
  const total = SERVICES.length;
  const allOnline = online === total;
  const fmt = (d) =>
    d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";

  return (
    <div className="dash-root">

      {/* ══ HERO ══ */}
      <div className="dash-hero">
        {/* decorative blobs */}
        <div className="dash-blob dash-blob-1" />
        <div className="dash-blob dash-blob-2" />

        <div className="dash-hero-left">
          <div className="dash-eyebrow">
            <span className="dash-live-dot" />
            LIVE DASHBOARD
          </div>
          <h1 className="dash-hero-title">AI Orchestra</h1>
          <p className="dash-hero-sub">
            Real-time monitoring and direct access to every AI microservice.
          </p>
          <div className="dash-hero-chips">
            <span className="dash-chip">
              <AccessTimeIcon sx={{ fontSize: 12 }} />
              {fmt(clock)}
            </span>
            <span className={`dash-chip ${allOnline ? "dash-chip-green" : "dash-chip-amber"}`}>
              {allOnline
                ? <><WifiIcon sx={{ fontSize: 12 }} /> All systems operational</>
                : <><WifiOffIcon sx={{ fontSize: 12 }} /> {online}/{total} services online</>
              }
            </span>
            <button className="dash-refresh" onClick={checkAll} disabled={checking}>
              <RefreshIcon sx={{ fontSize: 13, animation: checking ? "spin 0.65s linear infinite" : "none" }} />
              Refresh
            </button>
          </div>
        </div>

        <div className="dash-hero-right">
          <HealthRing online={online} total={total} />
          <div className="dash-ring-meta">
            <span style={{ fontSize: 12, fontWeight: 600, color: "#b7c9dd" }}>System Health</span>
            <span style={{ fontSize: 11, color: "#9bb3cf", marginTop: 1 }}>
              {lastChecked ? `Updated ${fmt(lastChecked)}` : "Checking…"}
            </span>
          </div>
        </div>
      </div>

      {/* ══ STATUS STRIP ══ */}
      <div className="dash-strip">
        {SERVICES.map((s) => {
          const h = health[s.id];
          return (
            <div key={s.id} className="dash-strip-item">
              <StatusDot status={h?.status ?? "checking"} />
              <span className="dash-strip-name">{s.title}</span>
              {h?.ms != null && <span className="dash-strip-ms">{h.ms}ms</span>}
            </div>
          );
        })}
      </div>

      {/* ══ SERVICE CARDS ══ */}
      <div className="dash-grid">
        {SERVICES.map((s) => {
          const h = health[s.id];
          const status = h?.status ?? "checking";
          const isOnline = status === "online";
          const statusLabel = status === "checking" ? "checking…" : status;
          const statusColor =
            status === "online"  ? "#16a34a" :
            status === "offline" ? "#dc2626" :
            status === "error"   ? "#d97706" : "#9ca3af";

          return (
            <Link
              key={s.to}
              to={s.to}
              className="dash-card"
              style={{ "--c-accent": s.color, "--c-bg": s.bg }}
            >
              {/* top-left icon + top-right status */}
              <div className="dash-card-head">
                <div className="dash-card-icon" style={{ background: s.bg, color: s.color }}>
                  {s.icon}
                </div>
                <div className="dash-card-badge" style={{ color: statusColor }}>
                  <StatusDot status={status} />
                  {statusLabel}
                </div>
              </div>

              {/* title + desc */}
              <div className="dash-card-body">
                <div className="dash-card-title">{s.title}</div>
                <div className="dash-card-desc">{s.desc}</div>
              </div>

              {/* footer: ping + open arrow */}
              <div className="dash-card-foot">
                <span className="dash-card-ping">
                  <AccessTimeIcon sx={{ fontSize: 11 }} />
                  {h?.ms != null ? `${h.ms} ms` : "— ms"}
                </span>
                <span className="dash-card-open">
                  Open <ArrowForwardIcon sx={{ fontSize: 12 }} />
                </span>
              </div>

              {/* bottom accent bar */}
              <div
                className="dash-card-bar"
                style={{ background: isOnline ? s.color : "#1a2e45" }}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
