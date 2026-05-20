import { BrowserRouter, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import ChatPage from "./pages/ChatPage";
import Home from "./pages/Home";
import ImagePage from "./pages/ImagePage";
import MonitoringPage from "./pages/MonitoringPage";
import RepoPage from "./pages/RepoPage";
import StoryPage from "./pages/StoryPage";
import VideoPage from "./pages/VideoPage";
import VoicePage from "./pages/VoicePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/image" element={<Layout><ImagePage /></Layout>} />
        <Route path="/chat" element={<Layout><ChatPage /></Layout>} />
        <Route path="/repo" element={<Layout><RepoPage /></Layout>} />
        <Route path="/story" element={<Layout><StoryPage /></Layout>} />
        <Route path="/video" element={<Layout><VideoPage /></Layout>} />
        <Route path="/voice" element={<Layout><VoicePage /></Layout>} />
        <Route path="/monitor" element={<Layout><MonitoringPage /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
