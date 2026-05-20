import { useState } from "react";
import { callOrchestrator } from "../services/api";
import SearchIcon from "@mui/icons-material/Search";
import GitHubIcon from "@mui/icons-material/GitHub";
import StarIcon from "@mui/icons-material/Star";
import TuneIcon from "@mui/icons-material/Tune";
import StorageIcon from "@mui/icons-material/Storage";

export default function RepoPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRepo, setSelectedRepo] = useState(null);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    const res = await callOrchestrator("repo", { query });
    setLoading(false);
    if (res) {
      setResults(res);
    } else {
      setError("Search failed. Make sure the repo service is running.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") search();
  };

  const github = results?.github ?? [];
  const hf = results?.huggingface ?? [];

  const openDetails = (repo, source) => {
    const isGitHub = source === "github";
    const repoUrl = isGitHub
      ? (repo.html_url ?? repo.url ?? `https://github.com/${repo.full_name ?? repo.name}`)
      : `https://huggingface.co/${repo.modelId ?? repo.id}`;

    setSelectedRepo({
      source,
      name: isGitHub ? (repo.full_name ?? repo.name ?? "Unknown repository") : (repo.modelId ?? repo.id ?? "Unknown model"),
      description: isGitHub ? repo.description : (repo.pipeline_tag ? `Task: ${repo.pipeline_tag}` : "No task provided."),
      explanation: repo.explanation ?? "No explanation available.",
      stars: repo.stargazers_count,
      language: repo.language,
      downloads: repo.downloads,
      likes: repo.likes,
      url: repoUrl,
    });
  };

  const closeDetails = () => {
    setSelectedRepo(null);
  };

  const heroStyle = {
    "--ph-bg": "#ecfdf5",
    "--ph-border": "#a7f3d0",
    "--ph-color": "#059669",
    "--ph-glow": "rgba(5,150,105,0.08)",
  };

  return (
    <div style={heroStyle}>
      {/* ══ HERO ══ */}
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <StorageIcon sx={{ fontSize: 13 }} />
          Repo Finder
        </div>
        <h1 className="ph-title">Discover AI Repositories</h1>
        <p className="ph-sub">
          Search GitHub and Hugging Face simultaneously to find the best AI models and projects.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#059669" }} />
            GitHub + HuggingFace · live search
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8006
          </span>
        </div>
      </div>

      {/* ══ Search ══ */}
      <div className="svc-panel" style={{ marginBottom: 16 }}>
        <div className="svc-panel-header">
          <span className="svc-panel-title">
            <SearchIcon sx={{ fontSize: 13 }} />
            Search Query
          </span>
        </div>
        <div className="svc-panel-body">
          <div style={{ display: "flex", gap: 8 }}>
            <input
              className="input-field"
              style={{ flex: 1 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. image generation, speech recognition, object detection…"
            />
            <button
              className="btn btn-primary"
              onClick={search}
              disabled={!query.trim() || loading}
              style={{ background: "#059669", borderColor: "#059669" }}
            >
              {loading
                ? <div className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                : <SearchIcon sx={{ fontSize: 15 }} />}
              Search
            </button>
          </div>
          {error && <p className="error-text" style={{ marginTop: 8 }}>{error}</p>}
        </div>
      </div>

      {/* ══ Results ══ */}
      {results && (
        <div className="two-col">
          {/* GitHub */}
          <div>
            <div className="svc-panel">
              <div className="svc-panel-header">
                <span className="svc-panel-title">
                  <GitHubIcon sx={{ fontSize: 13 }} />
                  GitHub Repositories
                </span>
                <span style={{ fontSize: 11, color: "#9bb3cf" }}>{github.length} results</span>
              </div>
              <div className="svc-panel-body" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {github.length === 0 && (
                  <p style={{ fontSize: 13, color: "#b7c9dd" }}>No results found.</p>
                )}
                {github.map((r, i) => (
                  <div
                    key={i}
                    className="rcard"
                    style={{ "--rcard-accent": "#059669" }}
                  >
                    <div className="rcard-name"><GitHubIcon sx={{ fontSize: 12, color: "#9bb3cf" }} />{r.full_name ?? r.name}</div>
                    {r.description && <div className="rcard-desc">{r.description}</div>}
                    {r.explanation && <div className="rcard-desc">{r.explanation}</div>}
                    <div className="rcard-meta">
                      {r.stargazers_count != null && (
                        <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                          <StarIcon sx={{ fontSize: 11 }} />
                          {r.stargazers_count.toLocaleString()}
                        </span>
                      )}
                      {r.language && <span>{r.language}</span>}
                    </div>
                    <div className="rcard-actions">
                      <a
                        className="rcard-open-link"
                        href={r.html_url ?? r.url ?? `https://github.com/${r.full_name ?? r.name}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open Repo
                      </a>
                      <button className="rcard-action-btn" onClick={() => openDetails(r, "github")}>
                        Read More
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Hugging Face */}
          <div>
            <div className="svc-panel">
              <div className="svc-panel-header">
                <span className="svc-panel-title">
                  <span style={{ fontSize: 13 }}>🤗</span>
                  Hugging Face Models
                </span>
                <span style={{ fontSize: 11, color: "#9bb3cf" }}>{hf.length} results</span>
              </div>
              <div className="svc-panel-body" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {hf.length === 0 && (
                  <p style={{ fontSize: 13, color: "#b7c9dd" }}>No results found.</p>
                )}
                {hf.map((r, i) => (
                  <div
                    key={i}
                    className="rcard"
                    style={{ "--rcard-accent": "#d97706" }}
                  >
                    <div className="rcard-name"><span style={{ fontSize: 12 }}>🤗</span>{r.modelId ?? r.id}</div>
                    {r.pipeline_tag && <div className="rcard-desc">Task: {r.pipeline_tag}</div>}
                    {r.explanation && <div className="rcard-desc">{r.explanation}</div>}
                    <div className="rcard-meta">
                      {r.downloads != null && <span>↓ {r.downloads.toLocaleString()}</span>}
                      {r.likes != null && <span>♥ {r.likes}</span>}
                    </div>
                    <div className="rcard-actions">
                      <a
                        className="rcard-open-link"
                        href={`https://huggingface.co/${r.modelId ?? r.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open Repo
                      </a>
                      <button className="rcard-action-btn" onClick={() => openDetails(r, "huggingface")}>
                        Read More
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedRepo && (
        <div className="repo-modal-overlay" onClick={closeDetails}>
          <div className="repo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="repo-modal-header">
              <div>
                <div className="repo-modal-source">{selectedRepo.source === "github" ? "GitHub Repository" : "Hugging Face Model"}</div>
                <h3 className="repo-modal-title">{selectedRepo.name}</h3>
              </div>
              <button className="repo-modal-close" onClick={closeDetails}>×</button>
            </div>

            <div className="repo-modal-body">
              <div className="repo-modal-block">
                <h4>Description</h4>
                <p>{selectedRepo.description || "No description provided."}</p>
              </div>

              <div className="repo-modal-block">
                <h4>Why Recommended</h4>
                <p>{selectedRepo.explanation}</p>
              </div>

              <div className="repo-modal-meta">
                {selectedRepo.stars != null && <span>Stars: {selectedRepo.stars.toLocaleString()}</span>}
                {selectedRepo.language && <span>Language: {selectedRepo.language}</span>}
                {selectedRepo.downloads != null && <span>Downloads: {selectedRepo.downloads.toLocaleString()}</span>}
                {selectedRepo.likes != null && <span>Likes: {selectedRepo.likes.toLocaleString()}</span>}
              </div>

              <a className="repo-modal-link" href={selectedRepo.url} target="_blank" rel="noreferrer">
                Open Repository Page
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
