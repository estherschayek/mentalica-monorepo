// // ===============================
// // File: src/pages/StatusPage.jsx
// // מסך סטטוס – ניסיון לנתיב הרשמי ואז Fallback ל-DEV, Timeline + פעולות
// // ===============================
// import { useEffect, useState } from "react";

// const API_BASE =
//   import.meta.env.VITE_API_BASE || "http://localhost:3000/notification";

// export default function StatusPage() {
//   const [messageId, setMessageId] = useState("");
//   const [status, setStatus] = useState(null);
//   const [error, setError] = useState(null);
//   const [polling, setPolling] = useState(false);

//   // נסה קודם את הנתיב הרשמי; אם נכשל – DEV
//   async function fetchStatus(id) {
//     setError(null);
//     setStatus(null);
//     try {
//       // רשמי
//       let res = await fetch(`${API_BASE}/notifications/${id}/status`);
//       if (!res.ok) {
//         // Fallback
//         res = await fetch(`${API_BASE}/dev/status/${id}`);
//       }
//       const data = await res.json();
//       if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
//       setStatus(data);
//     } catch (e) {
//       setError(e.message);
//     }
//   }

//   // Timeline קטן לפי שדות זמנים
//   function renderTimeline(s) {
//     if (!s) return null;
//     const items = [
//       { label: "Created", date: s.createdAt },
//       { label: "Delivered", date: s.deliveredAt },
//       { label: "Read", date: s.readAt },
//     ].filter((x) => x.date);
//     if (!items.length) return null;
//     return (
//       <div style={{ marginTop: 8 }}>
//         <strong>Timeline:</strong>
//         <ul style={{ marginTop: 6 }}>
//           {items.map((it) => (
//             <li key={it.label}>
//               {it.label}: <code>{new Date(it.date).toLocaleString()}</code>
//             </li>
//           ))}
//         </ul>
//       </div>
//     );
//   }

//   // פעולות
//   async function doAction(kind) {
//     if (!messageId) return;
//     setError(null);
//     try {
//       let endpoint = "";
//       let method = "PATCH";
//       if (kind === "cancel")
//         endpoint = `${API_BASE}/notifications/${messageId}/cancel`;
//       if (kind === "archive")
//         endpoint = `${API_BASE}/notifications/${messageId}/archive`;
//       if (kind === "resend") {
//         endpoint = `${API_BASE}/notifications/${messageId}/resend`;
//         method = "POST";
//       }
//       const res = await fetch(endpoint, { method });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
//       // רענן סטטוס אחרי פעולה
//       fetchStatus(messageId);
//     } catch (e) {
//       setError(e.message);
//     }
//   }

//   // Polling פשוט (כל 5 שניות)
//   useEffect(() => {
//     if (!polling || !messageId) return;
//     const t = setInterval(() => fetchStatus(messageId), 5000);
//     return () => clearInterval(t);
//   }, [polling, messageId]);

//   return (
//     <div className="card">
//       <h3 style={{ marginTop: 0 }}>סטטוס הודעה</h3>

//       <div className="row cols-3">
//         <label>
//           Message ID
//           <input
//             value={messageId}
//             onChange={(e) => setMessageId(e.target.value.trim())}
//             placeholder="68cc7e883bc6...."
//           />
//         </label>
//         <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
//           <button onClick={() => messageId && fetchStatus(messageId)}>
//             בדיקה
//           </button>
//           <label
//             style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
//           >
//             <input
//               type="checkbox"
//               checked={polling}
//               onChange={(e) => setPolling(e.target.checked)}
//             />
//             בצע בדיקה אוטומטית (5s)
//           </label>
//         </div>
//       </div>

//       {error && <div className="alert">שגיאה: {error}</div>}

//       {status && (
//         <div style={{ marginTop: 12 }}>
//           <div>
//             <strong>ID:</strong>{" "}
//             <code>{status.id || status._id || messageId}</code>
//           </div>
//           <div>
//             <strong>Status:</strong> <code>{status.status}</code>
//           </div>
//           {status.channel && (
//             <div>
//               <strong>Channel:</strong> <code>{status.channel}</code>
//             </div>
//           )}
//           {status.module && (
//             <div>
//               <strong>Module:</strong> <code>{status.module}</code>
//             </div>
//           )}
//           {status.type && (
//             <div>
//               <strong>Type:</strong> <code>{status.type}</code>
//             </div>
//           )}

//           {renderTimeline(status)}

//           {/* פעולות */}
//           <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
//             <button onClick={() => doAction("cancel")}>בטל תזמון</button>
//             <button onClick={() => doAction("resend")}>שליחה מחדש</button>
//             <button onClick={() => doAction("archive")}>סמן כ-archived</button>
//           </div>

//           {/* תצוגת JSON מלאה לצורך דיבוג */}
//           <details style={{ marginTop: 12 }}>
//             <summary>Raw JSON</summary>
//             <pre dir="ltr" style={{ whiteSpace: "pre-wrap" }}>
//               {JSON.stringify(status, null, 2)}
//             </pre>
//           </details>
//         </div>
//       )}
//     </div>
//   );
// }

import { useState } from "react";
import { getMessage, getMessageByShort, getThread } from "../lib/api";

export default function StatusPage() {
  const [query, setQuery] = useState(""); // יכול להיות _id או shortId
  const [msg, setMsg] = useState(null);
  const [thread, setThread] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFetch(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMsg(null);
    setThread(null);
    try {
      const looksLikeShort =
        query &&
        query.length <= 12 &&
        !query.includes(":") &&
        !query.includes("-");
      const message = looksLikeShort
        ? await getMessageByShort(query)
        : await getMessage(query);
      setMsg(message);

      // אם יש threadId או שההודעה עצמה היא root
      const rootId = message.threadId || message._id;
      const t = await getThread(rootId);
      setThread(t);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "24px auto", padding: 16 }}>
      <h2>סטטוס הודעה</h2>
      <form onSubmit={onFetch}>
        <label>הזן מזהה (_id) או shortId: </label>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="66fb... או AbC123xYz"
        />
        <button disabled={busy} type="submit">
          {busy ? "טוען…" : "חפש"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {msg && (
        <>
          <h3 style={{ marginTop: 16 }}>פרטי הודעה</h3>
          <table>
            <tbody>
              <tr>
                <td>
                  <b>ID</b>
                </td>
                <td>{msg._id}</td>
              </tr>
              <tr>
                <td>
                  <b>shortId</b>
                </td>
                <td>{msg.shortId}</td>
              </tr>
              <tr>
                <td>
                  <b>נוצרה</b>
                </td>
                <td>{new Date(msg.createdAt).toLocaleString()}</td>
              </tr>
              <tr>
                <td>
                  <b>עודכנה</b>
                </td>
                <td>{new Date(msg.updatedAt).toLocaleString()}</td>
              </tr>
              <tr>
                <td>
                  <b>sendAt</b>
                </td>
                <td>
                  {msg.sendAt ? new Date(msg.sendAt).toLocaleString() : "-"}
                </td>
              </tr>
              <tr>
                <td>
                  <b>module</b>
                </td>
                <td>{msg.module}</td>
              </tr>
              <tr>
                <td>
                  <b>typeCode</b>
                </td>
                <td>{msg.typeCode}</td>
              </tr>
              <tr>
                <td>
                  <b>type</b>
                </td>
                <td>{msg.type}</td>
              </tr>
              <tr>
                <td>
                  <b>channel</b>
                </td>
                <td>{msg.channel}</td>
              </tr>
              <tr>
                <td>
                  <b>targetEmail</b>
                </td>
                <td>{msg.targetEmail || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>therapistCode</b>
                </td>
                <td>{msg.therapistCode || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>userCode</b>
                </td>
                <td>{msg.userCode || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>sourceEmail</b>
                </td>
                <td>{msg.sourceEmail || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>sourceIp</b>
                </td>
                <td>{msg.sourceIp || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>threadId</b>
                </td>
                <td>{msg.threadId || "-"}</td>
              </tr>
              <tr>
                <td>
                  <b>status</b>
                </td>
                <td>{msg.status}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {thread && (
        <>
          <h3 style={{ marginTop: 16 }}>שרשור ({thread.count})</h3>
          <ol>
            {thread.messages.map((m) => (
              <li key={m._id}>
                <code>{m._id}</code> — {new Date(m.createdAt).toLocaleString()}{" "}
                — <b>{m.typeCode}</b> — {m.status}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
