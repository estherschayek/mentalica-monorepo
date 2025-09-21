import { Link, Route, Routes, Navigate } from "react-router-dom";
import SendPage from "./pages/SendPage.jsx";
import StatusPage from "./pages/StatusPage.jsx";

export default function App() {
  return (
    <div
      style={{ maxWidth: 900, margin: "40px auto", fontFamily: "sans-serif" }}
    >
      <header style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        <h2 style={{ marginRight: "auto" }}>Notification Center – Demo UI</h2>
        <Link to="/send">שליחת הודעה</Link>
        <Link to="/status">סטטוס הודעה</Link>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/send" />} />
        <Route path="/send" element={<SendPage />} />
        <Route path="/status" element={<StatusPage />} />
      </Routes>
    </div>
  );
}
