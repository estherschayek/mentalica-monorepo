import { useEffect, useMemo, useRef, useState } from "react";
const API =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/notification";

export function StatusPage() {
  const [id, setId] = useState(""); // id of the message to check status
  const [data, setData] = useState(null); // result JSON from server
  const [error, setError] = useState(null); // error text if request failed
  const [loading, setLoading] = useState(false); // Loading while contacting the server
  const [auto, setAuto] = useState(true); // רענון אוטומטי
  const timerRef = useRef(null);

  const statusColor = useMemo(() => {
    const s = data?.status;
    return s === "failed"
      ? "#d32f2f"
      : s === "delivered" || s === "read"
      ? "#2e7d32"
      : s === "sent"
      ? "#1976d2"
      : "#9e9e9e"; // queued/unknown
  }, [data]);

  useEffect(() => {
    if (!auto || !id) return;
    // עצירה אוטומטית כשמסיימים
    const done = ["failed", "delivered", "read"].includes(data?.status);
    if (done) return;

    timerRef.current = setInterval(() => {
      fetchStatus(false);
    }, 5000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, id, data?.status]);

  function fmtRel(iso) {
    if (!iso) return "—";
    const diff = Date.now() - new Date(iso).getTime();
    const abs = Math.abs(diff);
    const mins = Math.round(abs / 60000);
    if (abs < 60000) return diff >= 0 ? "הרגע" : "בעוד רגע";
    if (mins < 60) return diff >= 0 ? `לפני ${mins} ד׳` : `בעוד ${mins} ד׳`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return diff >= 0 ? `לפני ${hrs} ש׳` : `בעוד ${hrs} ש׳`;
    const days = Math.round(hrs / 24);
    return diff >= 0 ? `לפני ${days} ימים` : `בעוד ${days} ימים`;
  }

  async function fetchStatus(showSpinner = true) {
    if (!id) return;
    showSpinner && setLoading(true);
    setError(null);
    // try {
    //   // 1) נתיב רשמי של שלב 2 (שירה): GET /notifications/:id/status
    //   let res = await fetch(`${API}/notifications/${id}/status`);
    //   let json = await res.json().catch(() => ({}));
    //   if (res.ok && json && json.status) {
    //     setData(json);
    //   } else {
    //     // 2) Fallback לנתיב dev: /dev/status/:id
    //     res = await fetch(`${API}/dev/status/${id}`);
    //     json = await res.json();
    //     if (!res.ok || json?.ok === false) {
    //       throw new Error(json?.error || `HTTP ${res.status}`);
    //     }
    //     setData(json);
    //   }
    // } catch (e) {
    //   setError(e.message);
    //   setData(null);
    // } finally {
    //   showSpinner && setLoading(false);
    // }
    let res = await fetch(`${API}/dev/status/${id}`);
    let json = await res.json();
    if (!res.ok || json?.ok === false) {
      throw new Error(json?.error || `HTTP ${res.status}`);
    }
    setData(json);
    showSpinner && setLoading(false);
  }

  function copyId() {
    if (!id) return;
    navigator.clipboard?.writeText(id);
  }

  return (
    <div>
      <h3>סטטוס הודעה</h3>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          placeholder="notification id"
          value={id}
          onChange={(e) => setId(e.target.value.trim())}
          style={{ flex: 1 }}
        />
        <button onClick={() => fetchStatus(true)} disabled={!id || loading}>
          {loading ? "טוען…" : "בדיקת סטטוס"}
        </button>
        <button onClick={copyId} disabled={!id}>
          העתק ID
        </button>
        <label
          style={{
            display: "inline-flex",
            gap: 6,
            alignItems: "center",
            marginInlineStart: 8,
          }}
        >
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
          />
          רענון אוטומטי
        </label>
      </div>

      {error && (
        <p style={{ color: "crimson", marginTop: 8 }}>שגיאה: {error}</p>
      )}

      {data && (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 8,
              background: "#f5f5f5",
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: statusColor,
              }}
            />
            <strong>סטטוס:</strong> {data.status}
          </div>

          <dl style={{ marginTop: 12, lineHeight: 1.8 }}>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>Channel</dt>
              <dd style={{ display: "inline", margin: 0 }}>{data.channel}</dd>
            </div>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>Module</dt>
              <dd style={{ display: "inline", margin: 0 }}>{data.module}</dd>
            </div>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>Type</dt>
              <dd style={{ display: "inline", margin: 0 }}>{data.type}</dd>
            </div>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>נוצר</dt>
              <dd style={{ display: "inline", margin: 0 }}>
                {fmtRel(data.createdAt)}
              </dd>
            </div>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>נמסר</dt>
              <dd style={{ display: "inline", margin: 0 }}>
                {fmtRel(data.deliveredAt)}
              </dd>
            </div>
            <div>
              <dt style={{ display: "inline-block", width: 110 }}>נקרא</dt>
              <dd style={{ display: "inline", margin: 0 }}>
                {fmtRel(data.readAt)}
              </dd>
            </div>
          </dl>

          <pre style={{ background: "#fafafa", padding: 12, borderRadius: 8 }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default StatusPage;
