import { useState } from "react";
import { callOrchestrator } from "../services/api";
import ImageIcon from "@mui/icons-material/Image";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import DownloadIcon from "@mui/icons-material/Download";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import TuneIcon from "@mui/icons-material/Tune";

export default function ImagePage() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setImage(null);
    const res = await callOrchestrator("image", { prompt });
    setLoading(false);
    if (res?.image_path) {
      setImage("http://localhost:8003/" + res.image_path);
    } else {
      setError("Generation failed. Make sure the image service is running.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleGenerate();
  };

  const heroStyle = {
    "--ph-bg": "#f5f3ff",
    "--ph-border": "#ddd6fe",
    "--ph-color": "#7c3aed",
    "--ph-glow": "rgba(124,58,237,0.08)",
  };

  return (
    <div style={heroStyle}>
      {/* ══ HERO ══ */}
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <ImageIcon sx={{ fontSize: 13 }} />
          Image Generation
        </div>
        <h1 className="ph-title">Generate Stunning Images</h1>
        <p className="ph-sub">
          Describe any scene in plain English and watch Stable Diffusion bring it to life
          with cinematic quality.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#7c3aed" }} />
            Stable Diffusion · sd-turbo
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8003
          </span>
        </div>
      </div>

      {/* ══ PROMPT ROW ══ */}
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
              placeholder="e.g. A futuristic city at sunset, cinematic lighting, 8K…"
            />
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={!prompt.trim() || loading}
              style={{ background: "#7c3aed", borderColor: "#7c3aed", whiteSpace: "nowrap" }}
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
            <ImageIcon sx={{ fontSize: 13 }} />
            Output
          </span>
          {image && (
            <div style={{ display: "flex", gap: 6 }}>
              <a href={image} download="generated.png" style={{ textDecoration: "none" }}>
                <button className="btn btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }}>
                  <DownloadIcon sx={{ fontSize: 13 }} /> Download
                </button>
              </a>
              <button
                className="btn btn-secondary"
                style={{ fontSize: 12, padding: "4px 10px" }}
                onClick={() => { setImage(null); setPrompt(""); }}
              >
                <RestartAltIcon sx={{ fontSize: 13 }} /> Clear
              </button>
            </div>
          )}
        </div>
        <div className="svc-panel-body">
          <div className={`result-area ${image ? "has-content" : ""}`} style={{ minHeight: 360 }}>
            {!image && !loading && !error && (
              <>
                <ImageIcon sx={{ fontSize: 58, color: "#e2e8f0" }} />
                <span className="result-area-label">Your generated image will appear here</span>
                <span style={{ fontSize: 12, color: "#cbd5e1" }}>Type a prompt above and click Generate</span>
              </>
            )}
            {loading && (
              <>
                <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, borderTopColor: "#7c3aed" }} />
                <span className="result-area-label">Generating image, please wait…</span>
              </>
            )}
            {error && <p className="error-text">{error}</p>}
            {image && <img src={image} alt="Generated" />}
          </div>
        </div>
      </div>
    </div>
  );
}
