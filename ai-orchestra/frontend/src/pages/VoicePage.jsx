import { useState, useRef } from "react";
import KeyboardVoiceIcon from "@mui/icons-material/KeyboardVoice";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import AudioFileIcon from "@mui/icons-material/AudioFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import TextSnippetIcon from "@mui/icons-material/TextSnippet";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import TuneIcon from "@mui/icons-material/Tune";

export default function VoicePage() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);

  const upload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setText("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("http://localhost:8001/process", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setText(data.text ?? "No transcript returned.");
    } catch {
      setError("Transcription failed. Make sure the voice service is running.");
    }
    setLoading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const copyText = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const heroStyle = {
    "--ph-bg": "#ecfeff",
    "--ph-border": "#a5f3fc",
    "--ph-color": "#0891b2",
    "--ph-glow": "rgba(8,145,178,0.08)",
  };

  return (
    <div style={heroStyle}>
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <KeyboardVoiceIcon sx={{ fontSize: 13 }} />
          Voice to Text
        </div>
        <h1 className="ph-title">Transcribe Audio Instantly</h1>
        <p className="ph-sub">
          Upload any audio file and Whisper will convert it to accurate, readable text in seconds.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#0891b2" }} />
            Whisper · speech recognition
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8001
          </span>
        </div>
      </div>

      <div className="two-col">
        <div>
          <div className="svc-panel">
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <UploadFileIcon sx={{ fontSize: 13 }} />
                Upload Audio
              </span>
            </div>
            <div className="svc-panel-body">
              <div
                className={`upload-zone-new ${file ? "uz-filled" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  style={{ display: "none" }}
                  onChange={(e) => setFile(e.target.files[0])}
                />
                {file
                  ? <CheckCircleIcon sx={{ fontSize: 44, color: "#22c55e" }} />
                  : <UploadFileIcon sx={{ fontSize: 44, color: "#cbd5e1" }} />}
                {file ? (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#15803d", display: "flex", alignItems: "center", gap: 5, justifyContent: "center" }}>
                      <AudioFileIcon sx={{ fontSize: 15 }} />{file.name}
                    </div>
                    <div style={{ fontSize: 12, color: "#155e75", marginTop: 3 }}>
                      {(file.size / 1024).toFixed(1)} KB · Click to change
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#155e75" }}>Drop audio here or click to browse</div>
                    <div style={{ fontSize: 12, color: "#0e7490", marginTop: 4 }}>MP3, WAV, M4A, OGG, FLAC</div>
                  </div>
                )}
              </div>

              <button
                className="btn btn-primary"
                onClick={upload}
                disabled={!file || loading}
                style={{ width: "100%", justifyContent: "center", background: "#0891b2", borderColor: "#0891b2" }}
              >
                {loading
                  ? <div className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                  : <KeyboardVoiceIcon sx={{ fontSize: 15 }} />}
                Transcribe
              </button>

              {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}
            </div>
          </div>
        </div>

        <div>
          <div className="svc-panel">
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <TextSnippetIcon sx={{ fontSize: 13 }} />
                Transcript
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                {text && (
                  <button className="btn btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={copyText}>
                    <ContentCopyIcon sx={{ fontSize: 12 }} />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                )}
                {text && (
                  <button className="btn btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={() => setText("")}>
                    <RestartAltIcon sx={{ fontSize: 12 }} /> Clear
                  </button>
                )}
              </div>
            </div>
            <div className="svc-panel-body">
              <div
                className="story-out"
                style={{ minHeight: 280, fontSize: 13.5, color: text ? "#dbe8f5" : "#b7c9dd" }}
              >
                {!text && !loading && "Transcribed text will appear here\u2026"}
                {loading && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#b7c9dd" }}>
                    <div className="spinner" style={{ width: 14, height: 14, borderTopColor: "#0891b2" }} />
                    Transcribing audio\u2026
                  </div>
                )}
                {text}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
