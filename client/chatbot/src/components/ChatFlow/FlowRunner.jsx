import React, { useEffect, useMemo, useState } from "react";
import { initFlow, getNextAction, answerAction } from "../../api/chatApi";

export default function FlowRunner({ chatId, flowId, apiRoot = "http://localhost:3004" }) {
  const [action, setAction] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");

  const loadNext = async () => {
    const nextRes = await getNextAction(chatId);
    if (!nextRes?.success) throw new Error(nextRes?.message || "getNextAction failed");
    setAction(nextRes.action);
    return nextRes.action;
  };

  // const advance = async (payload = {}) => {
  //   const ansRes = await answerAction({ chatId, ...payload });
  //   if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");
  //   return loadNext();
  // };
  const onChoose = async (opt) => {
  if (!chatId) return;

  const optionId = typeof opt === "string" ? opt : opt.id;
  const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id);

  setLoading(true);
  setError("");

  try {
    pushUserBubble(label);

    const ansRes = await answerAction({ chatId, optionId, label });
    if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction נכשל");

    const next = await loadNext(chatId);

    if (next?.type && next.type !== "message" && next.type !== "endConversation") {
      const txt = safeTextFromAction(next);
      if (txt) pushBotBubble(txt);
    }
  } catch (e) {
    setError(e?.message || String(e));
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    if (!chatId || !flowId) return;

    (async () => {
      try {
        setError("");
        setLoading(true);

        const initRes = await initFlow({ chatId, flowId });
        if (!initRes?.success) throw new Error(initRes?.message || "initFlow failed");

        await loadNext();
      } catch (e) {
        setError(e?.message || String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [chatId, flowId]);

  const promptText = useMemo(() => {
    if (!action) return "";
    const c = action.content || {};
    return (
      c.text ||
      c.question ||        // ✅ אצלך זה question
      c.caption ||         // ✅ uploadImage
      c.prompt ||
      c.content ||         // ✅ message.content.content
      ""
    );
  }, [action]);

  const options = useMemo(() => {
    if (action?.type !== "choice") return [];
    const arr = action.content?.options || [];
    return arr
      .map((o) => (typeof o === "string" ? { id: o, label: o } : { id: o.id, label: o.label || o.text || "" }))
      .filter((o) => o.id && o.label); // ✅ מסנן ריקים (יש לך option עם label "")
  }, [action]);

  // ===== RENDER =====
  if (error) {
    return (
      <div dir="rtl" style={{ padding: 16, color: "crimson" }}>
        שגיאה: {error}
        <div style={{ marginTop: 10 }}>
          <button onClick={() => window.location.reload()}>נסה שוב</button>
        </div>
      </div>
    );
  }

  if (!action) return <div dir="rtl" style={{ padding: 16 }}>{loading ? "טוען..." : "אין פעולה"}</div>;

  // 1) END
  if (action.type === "endConversation") {
    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ padding: 14, borderRadius: 12, border: "1px solid #eee", background: "white" }}>
          {promptText || "סיימנו."}
        </div>
      </div>
    );
  }

  // 2) MESSAGE
  if (action.type === "message") {
    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ padding: 14, borderRadius: 12, border: "1px solid #eee", background: "white" }}>
          {promptText}
        </div>

        <button
          disabled={loading}
          onClick={async () => {
            try {
              setLoading(true);
              await advance({});
            } catch (e) {
              setError(e?.message || String(e));
            } finally {
              setLoading(false);
            }
          }}
          style={{ marginTop: 12, padding: "12px 16px", borderRadius: 12, border: "1px solid #ddd", background: "white" }}
        >
          המשך
        </button>
      </div>
    );
  }

  // 3) LINK
  if (action.type === "link") {
    const url = action.content?.url;
    const textToShow = action.content?.text || promptText || "קישור";

    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ padding: 14, borderRadius: 12, border: "1px solid #eee", background: "white" }}>
          {textToShow}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button
            disabled={!url}
            onClick={() => url && window.open(url, "_blank")}
            style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: "1px solid #ddd", background: "white" }}
          >
            פתח קישור
          </button>

          <button
            disabled={loading}
            onClick={async () => {
              try {
                setLoading(true);
                await advance({});
              } catch (e) {
                setError(e?.message || String(e));
              } finally {
                setLoading(false);
              }
            }}
            style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: "1px solid #ddd", background: "white" }}
          >
            המשך
          </button>
        </div>
      </div>
    );
  }

  // 4) CHOICE
  if (action.type === "choice") {
    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ marginBottom: 14, fontSize: 18 }}>{promptText || "בחר/י:"}</div>

        <div style={{ display: "grid", gap: 10 }}>
          {options.map((opt) => (
            <button
              key={opt.id}
              disabled={loading}
              onClick={async () => {
                try {
                  setLoading(true);
                  await advance({ optionId: opt.id, label: opt.label });
                } catch (e) {
                  setError(e?.message || String(e));
                } finally {
                  setLoading(false);
                }
              }}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: 12,
                border: "1px solid #ddd",
                background: "white",
                cursor: "pointer",
                textAlign: "right",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {loading && <div style={{ marginTop: 10 }}>טוען...</div>}
      </div>
    );
  }

  // 5) OPEN QUESTION
  if (action.type === "openQuestion") {
    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ marginBottom: 14, fontSize: 18 }}>{promptText || "כתוב/כתבי תשובה:"}</div>

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="הקלד/י כאן..."
          style={{ width: "100%", padding: 12, borderRadius: 12, border: "1px solid #ddd" }}
        />

        <button
          disabled={loading || !text.trim()}
          onClick={async () => {
            try {
              setLoading(true);
              await advance({ text: text.trim() });
              setText("");
            } catch (e) {
              setError(e?.message || String(e));
            } finally {
              setLoading(false);
            }
          }}
          style={{ marginTop: 12, padding: "12px 16px", borderRadius: 12, border: "1px solid #ddd", background: "white" }}
        >
          שלח
        </button>

        {loading && <div style={{ marginTop: 10 }}>טוען...</div>}
      </div>
    );
  }

  // 6) UPLOAD IMAGE / FILE (מינימום)
  if (action.type === "uploadImage" || action.type === "uploadFile") {
    const caption = action.content?.caption || promptText || "העלאה";
    const img = action.content?.imageUrl;

    // אם ה-url אצלך 3000, אפשר להציג; אם שמרת יחסית (/uploads/...) נצמיד apiRoot
    const resolvedImg = img?.startsWith("http") ? img : img ? `${apiRoot}${img}` : null;

    return (
      <div dir="rtl" style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
        <div style={{ marginBottom: 10, fontSize: 18 }}>{caption}</div>

        {resolvedImg && (
          <img
            src={resolvedImg}
            alt="preview"
            style={{ width: "100%", borderRadius: 12, border: "1px solid #eee", marginBottom: 12 }}
          />
        )}

        <div style={{ fontSize: 12, opacity: 0.75 }}>
          בשלב הזה נחבר העלאת קובץ אמיתית ל־/api/attachments/upload ואז נשלח לשרת:
          {" { attachmentId, url, kind } "}
        </div>
      </div>
    );
  }

  return (
    <pre dir="ltr" style={{ background: "#f6f6f6", padding: 12, margin: 16 }}>
      {JSON.stringify(action, null, 2)}
    </pre>
  );
}
