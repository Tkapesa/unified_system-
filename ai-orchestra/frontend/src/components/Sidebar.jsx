import { Link } from "react-router-dom";

export default function Sidebar() {
  const style = {
    width: "200px",
    background: "#111",
    color: "white",
    padding: "10px",
  };

  const linkStyle = {
    display: "block",
    padding: "10px",
    color: "white",
    textDecoration: "none",
  };

  return (
    <div style={style}>
      <h3>AI Orchestra</h3>

      <Link to="/image" style={linkStyle}>Image</Link>
      <Link to="/chat" style={linkStyle}>Chat</Link>
      <Link to="/repo" style={linkStyle}>Repo</Link>
      <Link to="/story" style={linkStyle}>Story</Link>
      <Link to="/video" style={linkStyle}>Video</Link>
      <Link to="/voice" style={linkStyle}>Voice</Link>
      <Link to="/monitor" style={linkStyle}>Monitoring</Link>
    </div>
  );
}
