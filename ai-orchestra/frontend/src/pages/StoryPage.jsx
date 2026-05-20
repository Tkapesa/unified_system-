import { useState } from "react";
import { callOrchestrator } from "../services/api";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import TuneIcon from "@mui/icons-material/Tune";

const GENRES = ["Adventure", "Mystery", "Romance", "Sci-Fi", "Horror", "Fantasy"];

export default function StoryPage() {
  const [prompt, setPrompt] = useState("");
  const [genre, setGenre] = useState("");
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    const fullPrompt = genre ? `[${genre}] ${prompt}` : prompt;
    const res = await callOrchestrator("story", { prompt: fullPrompt });
    setLoading(false);
    if (res?.story) {
      setStory(res.story);
    } else {
      setError("Generation failed. Make sure the story service is running.");
    }
  };

  const copyStory = () => {
    navigator.clipboard.writeText(story);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const heroStyle = {
    "--ph-bg": "#fffbeb",
    "--ph-border": "#fde68a",
    "--ph-color": "#d97706",
    "--ph-glow": "rgba(217,119,6,0.08)",
  };

  return (
    <div style={heroStyle}>
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <AutoStoriesIcon sx={{ fontSize: 13 }} />
          Story Generation
        </div>
        <h1 className="ph-title">Write Your Story</h1>
        <p className="ph-sub">
          Pick a genre, describe your idea, and let the AI craft a compelling short story.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#d97706" }} />
            GPT-4o · creative writing
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8005
          </span>
        </div>
      </div>

      <div className="two-col">
        <div>
          <div className="svc-panel">
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <AutoFixHighIcon sx={{ fontSize: 13 }} />
                Story Prompt
              </span>
            </div>
            <div className="svc-panel-body">
              <div className="field-group">
                <label className="section-label">Genre (optional)</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {GENRES.map((g) => (
                    <button
                      key={g}
                      className={`genre-chip ${genre === g ? "genre-active" : ""}`}
                      onClick={() => setGenre(genre === g ? "" : g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-group">
                <label className="section-label">Your Prompt</label>
                <textarea
                  className="input-field"
                  style={{ minHeight: 140 }}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A detective wakes up with no memory in a city frozen in time…"
                />
              </div>

              <button
                className="btn btn-primary"
                onClick={generate}
                disabled={!prompt.trim() || loading}
                style={{ width: "100%", justifyContent: "center", background: "#d97706", borderColor: "#d97706" }}
              >
                {loading
                  ? <div className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                  : <AutoFixHighIcon sx={{ fontSize: 15 }} />}
                Generate Story
              </button>

              {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}
            </div>
          </div>
        </div>

        <div>
          <div className="svc-panel">
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <AutoStoriesIcon sx={{ fontSize: 13 }} />
                Generated Story
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                {story && (
                  <button className="btn btn-secondary" style={{ fontSize: 11, padding: "3px 10px" }} onClick={copyStory}>
                    <ContentCopyIcon sx={{ fontSize: 12 }} />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                )}
                {story && (
                  <button className="btn btn-secondary" style={{ fontSize: 11, padding: "3px 10px" }} onClick={() => setStory("")}>
                    <RestartAltIcon sx={{ fontSize: 12 }} /> Clear
                  </button>
                )}
              </div>
            </div>
            <div className="svc-panel-body">
              <div className="story-out" style={{ minHeight: 320, color: story ? "#dbe8f5" : "#b7c9dd", fontSize: 13.5 }}>
                {!story && !loading && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 280, gap: 10 }}>
                    <AutoStoriesIcon sx={{ fontSize: 44, color: "#e2e8f0" }} />
                    <span>Your story will appear here…</span>
                  </div>
                )}
                {loading && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 280, gap: 10 }}>
                    <div className="spinner" style={{ width: 26, height: 26, borderTopColor: "#d97706" }} />
                    <span>Writing your story…</span>
                  </div>
                )}
                {story}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
