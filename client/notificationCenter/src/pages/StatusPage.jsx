// ===============================
// File: src/pages/StatusPage.jsx
// מסך סטטוס – ניסיון לנתיב הרשמי ואז Fallback ל-DEV, Timeline + פעולות
// ===============================
import { useEffect, useState } from "react";

const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/notification";

export default function StatusPage() {
  const [messageId, setMessageId] = useState("");
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [polling, setPolling] = useState(false);

  // נסה קודם את הנתיב הרשמי; אם נכשל – DEV
  async function fetchStatus(id) {
    setError(null);
    setStatus(null);
    try {
      // רשמי
      let res = await fetch(`${API_BASE}/notifications/${id}/status`);
      if (!res.ok) {
        // Fallback
        res = await fetch(`${API_BASE}/dev/status/${id}`);
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      setStatus(data);
    } catch (e) {
      setError(e.message);
    }
  }

  // Timeline קטן לפי שדות זמנים
  function renderTimeline(s) {
    if (!s) return null;
    const items = [
      { label: "Created", date: s.createdAt },
      { label: "Delivered", date: s.deliveredAt },
      { label: "Read", date: s.readAt },
    ].filter((x) => x.date);
    if (!items.length) return null;
    return (
      <div style={{ marginTop: 8 }}>
        <strong>Timeline:</strong>
        <ul style={{ marginTop: 6 }}>
          {items.map((it) => (
            <li key={it.label}>
              {it.label}: <code>{new Date(it.date).toLocaleString()}</code>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // פעולות
  async function doAction(kind) {
    if (!messageId) return;
    setError(null);
    try {
      let endpoint = "";
      let method = "PATCH";
      if (kind === "cancel")
        endpoint = `${API_BASE}/notifications/${messageId}/cancel`;
      if (kind === "archive")
        endpoint = `${API_BASE}/notifications/${messageId}/archive`;
      if (kind === "resend") {
        endpoint = `${API_BASE}/notifications/${messageId}/resend`;
        method = "POST";
      }
      const res = await fetch(endpoint, { method });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      // רענן סטטוס אחרי פעולה
      fetchStatus(messageId);
    } catch (e) {
      setError(e.message);
    }
  }

  // Polling פשוט (כל 5 שניות)
  useEffect(() => {
    if (!polling || !messageId) return;
    const t = setInterval(() => fetchStatus(messageId), 5000);
    return () => clearInterval(t);
  }, [polling, messageId]);

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>סטטוס הודעה</h3>

      <div className="row cols-3">
        <label>
          Message ID
          <input
            value={messageId}
            onChange={(e) => setMessageId(e.target.value.trim())}
            placeholder="68cc7e883bc6...."
          />
        </label>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <button onClick={() => messageId && fetchStatus(messageId)}>
            בדיקה
          </button>
          <label
            style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
          >
            <input
              type="checkbox"
              checked={polling}
              onChange={(e) => setPolling(e.target.checked)}
            />
            בצע בדיקה אוטומטית (5s)
          </label>
        </div>
      </div>

      {error && <div className="alert">שגיאה: {error}</div>}

      {status && (
        <div style={{ marginTop: 12 }}>
          <div>
            <strong>ID:</strong>{" "}
            <code>{status.id || status._id || messageId}</code>
          </div>
          <div>
            <strong>Status:</strong> <code>{status.status}</code>
          </div>
          {status.channel && (
            <div>
              <strong>Channel:</strong> <code>{status.channel}</code>
            </div>
          )}
          {status.module && (
            <div>
              <strong>Module:</strong> <code>{status.module}</code>
            </div>
          )}
          {status.type && (
            <div>
              <strong>Type:</strong> <code>{status.type}</code>
            </div>
          )}

          {renderTimeline(status)}

          {/* פעולות */}
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button onClick={() => doAction("cancel")}>בטל תזמון</button>
            <button onClick={() => doAction("resend")}>שליחה מחדש</button>
            <button onClick={() => doAction("archive")}>סמן כ-archived</button>
          </div>

          {/* תצוגת JSON מלאה לצורך דיבוג */}
          <details style={{ marginTop: 12 }}>
            <summary>Raw JSON</summary>
            <pre dir="ltr" style={{ whiteSpace: "pre-wrap" }}>
              {JSON.stringify(status, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}
