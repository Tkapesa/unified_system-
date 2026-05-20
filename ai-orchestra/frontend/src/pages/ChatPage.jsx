import { useState, useRef, useEffect } from "react";
import { 
  createConversation, 
  getConversation, 
  addMessageToConversation,
  deleteConversation 
} from "../services/api";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import CodeIcon from "@mui/icons-material/Code";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import SendIcon from "@mui/icons-material/Send";
import ChatIcon from "@mui/icons-material/Chat";
import TuneIcon from "@mui/icons-material/Tune";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

const CHARACTERS = [
  { id: "ai_assistant",  label: "Assistant",   Icon: SmartToyIcon,    desc: "General AI helper",      color: "#22d3ee",  bg: "rgba(34,211,238,0.1)" },
  { id: "ai_musician",   label: "Musician",    Icon: MusicNoteIcon,   desc: "Harmony & composition",  color: "#a78bfa",  bg: "rgba(167,139,250,0.1)" },
  { id: "ai_programmer", label: "Programmer",  Icon: CodeIcon,        desc: "Software engineering",   color: "#34d399",  bg: "rgba(52,211,153,0.1)" },
  { id: "ai_storyteller",label: "Storyteller", Icon: AutoStoriesIcon, desc: "Creative narratives",    color: "#fbbf24",  bg: "rgba(251,191,36,0.1)" },
];

export default function ChatPage() {
  const [character, setCharacter] = useState("ai_assistant");
  const [message, setMessage] = useState("");
  const [conversationIds, setConversationIds] = useState({});
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const bottomRef = useRef(null);

  const chat = currentConversation?.messages ?? [];
  const currentConvId = conversationIds[character];

  // Initialize conversations for each character on mount
  useEffect(() => {
    const initializeConversations = async () => {
      setInitializing(true);
      const ids = {};
      
      for (const char of CHARACTERS) {
        const stored = localStorage.getItem(`conv_${char.id}`);
        if (stored) {
          ids[char.id] = stored;
        } else {
          const conv = await createConversation(char.id, `${char.label} Chat`);
          if (conv?.id) {
            ids[char.id] = conv.id;
            localStorage.setItem(`conv_${char.id}`, conv.id);
          }
        }
      }
      
      setConversationIds(ids);
      
      // Load the initial character's conversation
      if (ids["ai_assistant"]) {
        const conv = await getConversation(ids["ai_assistant"]);
        if (conv) {
          setCurrentConversation(conv);
        }
      }
      
      setInitializing(false);
    };

    initializeConversations();
  }, []);

  // Load conversation when character changes
  useEffect(() => {
    if (!initializing && currentConvId) {
      const loadConversation = async () => {
        const conv = await getConversation(currentConvId);
        if (conv) {
          setCurrentConversation(conv);
        }
      };
      loadConversation();
    }
  }, [character, currentConvId, initializing]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  const sendMessage = async () => {
    const text = message.trim();
    if (!text || loading || !currentConvId) return;
    
    setMessage("");
    setLoading(true);
    
    const updatedConv = await addMessageToConversation(currentConvId, character, text);
    
    setLoading(false);
    if (updatedConv) {
      setCurrentConversation(updatedConv);
    } else {
      setCurrentConversation((prev) => prev ? {
        ...prev,
        messages: [
          ...prev.messages,
          { id: Date.now().toString(), role: "assistant", content: "Chat service is unavailable. Check that backend chat_service is running on :8004." }
        ]
      } : null);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = async () => {
    if (currentConvId) {
      await deleteConversation(currentConvId);
      const newConv = await createConversation(character, `${CHARACTERS.find(c => c.id === character)?.label} Chat`);
      if (newConv?.id) {
        setConversationIds((prev) => ({
          ...prev,
          [character]: newConv.id
        }));
        localStorage.setItem(`conv_${character}`, newConv.id);
        setCurrentConversation(newConv);
      }
    }
  };

  const selected = CHARACTERS.find((c) => c.id === character);

  const heroStyle = {
    "--ph-bg": "#0d1a2a",
    "--ph-border": "#1a2e45",
    "--ph-color": "#22d3ee",
    "--ph-glow": "rgba(34,211,238,0.07)",
  };

  if (initializing) {
    return (
      <div style={heroStyle}>
        <div className="page-hero">
          <div className="ph-blob ph-blob-1" />
          <div className="ph-blob ph-blob-2" />
          <h1 className="ph-title">Loading conversations…</h1>
        </div>
      </div>
    );
  }

  return (
    <div style={heroStyle}>
      {/* ══ HERO ══ */}
      <div className="page-hero">
        <div className="ph-blob ph-blob-1" />
        <div className="ph-blob ph-blob-2" />
        <div className="ph-eyebrow">
          <ChatIcon sx={{ fontSize: 13 }} />
          Character Chat
        </div>
        <h1 className="ph-title">Chat with AI Personas</h1>
        <p className="ph-sub">
          Select a character and have a conversation with a specialized AI personality. Your conversations are saved automatically.
        </p>
        <div className="ph-foot">
          <span className="ph-chip">
            <span className="ph-chip-dot" style={{ background: "#0078d4" }} />
            Ollama · llama3.2:3b
          </span>
          <span className="ph-chip">
            <TuneIcon sx={{ fontSize: 12 }} />
            Port :8004
          </span>
        </div>
      </div>

      <div className="two-col" style={{ gridTemplateColumns: "260px 1fr" }}>
        {/* ══ LEFT: Characters ══ */}
        <div>
          <div className="svc-panel">
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <SmartToyIcon sx={{ fontSize: 13 }} />
                Characters
              </span>
            </div>
            <div className="svc-panel-body" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {CHARACTERS.map((c) => {
                const active = character === c.id;
                const convId = conversationIds[c.id];
                return (
                  <button
                    key={c.id}
                    className={`char-btn ${active ? "char-selected" : ""}`}
                    style={active ? { borderColor: c.color, background: c.bg } : {}}
                    onClick={() => setCharacter(c.id)}
                    title={convId ? `Conversation: ${convId.substring(0, 8)}...` : "Loading..."}
                  >
                    <span
                      className="char-avatar"
                            style={{ background: active ? c.color : "rgba(255,255,255,0.05)", color: active ? "#0f1929" : "#9bb3cf" }}
                    >
                      <c.Icon sx={{ fontSize: 14 }} />
                    </span>
                    <div>
                            <div style={{ fontWeight: 600, fontSize: 12.5, color: active ? c.color : "#b7c9dd" }}>{c.label}</div>
                            <div style={{ fontSize: 11, color: "#9bb3cf", marginTop: 1 }}>{c.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ══ RIGHT: Chat Window ══ */}
        <div>
          <div className="svc-panel" style={{ height: "100%" }}>
            <div className="svc-panel-header">
              <span className="svc-panel-title">
                <span className="chat-top-dot" style={{ background: selected?.color }} />
                {selected?.label}
              </span>
              {chat.length > 0 && (
                <button className="btn btn-secondary" style={{ fontSize: 11, padding: "3px 10px" }} onClick={clearConversation}>
                  <DeleteSweepIcon sx={{ fontSize: 12 }} /> Clear
                </button>

              )}
            </div>
            <div className="svc-panel-body" style={{ display: "flex", flexDirection: "column", gap: 0, padding: 0 }}>
              <div className="chat-window">
                <div className="chat-feed">
                  {chat.length === 0 && !loading && (
                    <div className="chat-empty-state">
                      <selected.Icon sx={{ fontSize: 38, color: "#7fa5c8" }} />
                      <span>Start a conversation with {selected?.label}…</span>
                    </div>
                  )}
                  {chat.map((msg, i) => (
                    <div key={msg.id || i} className={`message-row ${msg.role === "user" ? "user-row" : ""}`}>
                      <div className={`message-avatar ${msg.role === "user" ? "user-avatar" : "bot-avatar"}`}
                        style={msg.role !== "user" ? { background: selected?.color } : {}}>
                        {msg.role === "user" ? "U" : selected?.label?.[0] ?? "A"}
                      </div>
                      <div className={`message-bubble ${msg.role === "user" ? "user-bubble" : "bot-bubble"}`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="message-row">
                      <div className="message-avatar bot-avatar" style={{ background: selected?.color }}>
                        {selected?.label?.[0] ?? "A"}
                      </div>
                      <div className="message-bubble bot-bubble">
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2, borderTopColor: selected?.color }} />
                            <span style={{ fontSize: 12, color: "#9bb3cf" }}>Thinking…</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <div className="chat-input-row" style={{ padding: "10px 14px", borderTop: "1px solid var(--border-color)" }}>
                  <input
                    className="input-field"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Message ${selected?.label ?? "AI"}…`}
                    disabled={loading}
                    style={{ flex: 1 }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={sendMessage}
                    disabled={!message.trim() || loading}
                    style={{ background: selected?.color, borderColor: selected?.color }}
                  >
                    <SendIcon sx={{ fontSize: 15 }} />
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
