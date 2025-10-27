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
