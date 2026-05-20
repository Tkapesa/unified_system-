import { useState } from "react";
import { callOrchestrator } from "../services/api";
import MovieIcon from "@mui/icons-material/Movie";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import VideocamIcon from "@mui/icons-material/Videocam";
import TuneIcon from "@mui/icons-material/Tune";

export default function VideoPage() {
  const [prompt, setPrompt] = useState("");
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setVideo(null);
    const res = await callOrchestrator("video", { prompt });
    setLoading(false);
    if (res?.video_path) {
      setVideo("http://localhost:8007/" + res.video_path);
    } else {
      setError("Generation failed. Make sure the video service is running.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleGenerate();
  };

  const heroStyle = {
    "--ph-bg": "#fdf2f8",
    "--ph-border": "#fbcfe8",
    "--ph-color": "#db2777",
    "--ph-glow": "rgba(219,39,119,0.08)",
  };

  return (
    <div style={heroStyle}>
      {/* ══ HERO ══ */}
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <VideocamIcon sx={{ fontSize: 13 }} />
          Video Generation
        </div>
        <h1 className="ph-title">Create AI-Powered Videos</h1>
        <p className="ph-sub">
          Turn a text description into a short video clip. Great for prototyping
          visual concepts and storyboards.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#db2777" }} />
            Video Service · active
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8007
          </span>
        </div>
      </div>

      {/* ══ PROMPT ══ */}
      <div className="svc-panel" style={{ marginBottom: 16 }}>
        <div className="svc-panel-header">
          <span className="svc-panel-title">
            <AutoFixHighIcon sx={{ fontSize: 13 }} />
            Prompt
          </span>
        </div>
        <div className="svc-panel-body">
          <div className="prompt-row">
            <input
              className="input-field"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. A timelapse of flowers blooming in a sunny meadow…"
            />
            <button
              className="btn btn-primary"
              style={{ background: "#db2777", borderColor: "#db2777", whiteSpace: "nowrap" }}
              onClick={handleGenerate}
              disabled={!prompt.trim() || loading}
            >
              {loading
                ? <div className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                : <AutoFixHighIcon sx={{ fontSize: 15 }} />}
              Generate
            </button>
          </div>
        </div>
      </div>

      {/* ══ RESULT ══ */}
      <div className="svc-panel">
        <div className="svc-panel-header">
          <span className="svc-panel-title">
            <MovieIcon sx={{ fontSize: 13 }} />
            Output
          </span>
          {video && (
            <button
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: "4px 10px" }}
              onClick={() => { setVideo(null); setPrompt(""); }}
            >
              <RestartAltIcon sx={{ fontSize: 13 }} /> Clear
            </button>
          )}
        </div>
        <div className="svc-panel-body">
          <div className={`result-area ${video ? "has-content" : ""}`} style={{ minHeight: 340, background: video ? "#111" : undefined }}>
            {!video && !loading && !error && (
              <>
                <MovieIcon sx={{ fontSize: 58, color: "#e2e8f0" }} />
                <span className="result-area-label">Your generated video will appear here</span>
              </>
            )}
            {loading && (
              <>
                <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, borderTopColor: "#db2777" }} />
                <span className="result-area-label">Generating video — this may take a while…</span>
              </>
            )}
            {error && <p className="error-text">{error}</p>}
            {video && (
              <video src={video} controls autoPlay style={{ maxWidth: "100%", maxHeight: 400, borderRadius: 6 }} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
