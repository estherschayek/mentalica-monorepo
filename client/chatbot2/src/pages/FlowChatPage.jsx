import React, { useEffect, useMemo, useRef, useState } from "react";
import "../styles/chatbot-ui.css";

import {
  startConversation,
  initFlow,
  getNextAction,
  answerAction,
} from "../api/chatApi";

export default function FlowChatPage() {
 
  // ====== מצב 2: עם פתיחת שיחה (אם כן עובד לך) ======
  const userId = "694d00276a220acd1a6c5485";
  const topic = "כושר גופני"; // שימי לב: זה topic של הצ'אט, לא של flow
  const FLOW_ID = "693aa5e619a044eb6a1ecc93"; // זה _id של ה-flow (ObjectId)
  const [chatId, setChatId] = useState(null);

  const [currentAction, setCurrentAction] = useState(null);
  const [messages, setMessages] = useState([]); // {id, role, kind, text, meta?}
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bootedRef = useRef(false);
  const listRef = useRef(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (!listRef.current) return;
      listRef.current.scrollTop = listRef.current.scrollHeight;
    });
  };

  useEffect(scrollToBottom, [messages, loading]);

  const textFromAction = (action) => {
    const c = action?.content || {};
    return (
      c.text ||
      c.question ||
      c.content ||
      c.caption ||
      c.title ||
      c.message ||
      ""
    );
  };

  const optionsFromAction = (action) => {
    const c = action?.content || {};
    return Array.isArray(c.options) ? c.options : [];
  };

  const pushBot = (text, meta = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "bot",
        kind: "text",
        text,
        meta,
      },
    ]);
  };

  const pushUser = (text, meta = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        kind: "text",
        text,
        meta,
      },
    ]);
  };

  const loadNext = async (cid) => {
    const nextRes = await getNextAction(cid);
    if (!nextRes?.success) throw new Error(nextRes?.message || "getNextAction failed");
    const action = nextRes.action;
    setCurrentAction(action);

    // פעולות בוט שמציגים מיד
    if (action?.type === "message") {
      const txt = textFromAction(action) || JSON.stringify(action.content || {});
      if (txt) pushBot(txt, { type: "message" });
    }

    if (action?.type === "endConversation") {
      const txt = textFromAction(action) || "סיימנו.";
      pushBot(txt, { type: "endConversation" });
    }

    // אם זה choice/openQuestion/link/upload — נציג “שאלה/הנחיה” כבוט
    if (
      action?.type === "choice" ||
      action?.type === "openQuestion" ||
      action?.type === "link" ||
      action?.type === "uploadImage" ||
      action?.type === "uploadFile"
    ) {
      const txt = textFromAction(action);
      if (txt) pushBot(txt, { type: action.type });
    }

    return action;
  };

  const boot = async () => {
    setError("");
    setLoading(true);
    try {
      let cid = chatId;

      // אם אין chatId — פותחים שיחה (אפשר להחליף למצב קבוע למעלה)
      if (!cid) {
        const startRes = await startConversation({ userId, topic, ipAddress: "127.0.0.1" });
        cid = startRes?.chat?._id;
        if (!cid) throw new Error("startConversation לא החזיר chatId");
        setChatId(cid);
      }

      // init flow
      const initRes = await initFlow({ chatId: cid, flowId: FLOW_ID });
      if (!initRes?.success) throw new Error(initRes?.message || "initFlow failed");

      // next
      await loadNext(cid);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ====== handlers ======
  const onSendText = async (text) => {
    const value = (text || "").trim();
    if (!value || !chatId) return;

    setLoading(true);
    setError("");
    try {
      pushUser(value);

      const ansRes = await answerAction({ chatId, text: value });
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");

      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const onChoose = async (opt) => {
    if (!chatId) return;

    const optionId = typeof opt === "string" ? opt : opt.id;
    const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id);

    setLoading(true);
    setError("");
    try {
      pushUser(label, { optionId });

      const ansRes = await answerAction({ chatId, optionId, label });
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");

      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const onContinue = async () => {
    if (!chatId) return;
    setLoading(true);
    setError("");
    try {
      const ansRes = await answerAction({ chatId }); // payload ריק מתקדם
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");
      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const actionType = currentAction?.type;
  const options = useMemo(() => optionsFromAction(currentAction), [currentAction]);

  return (
    <div className="cb-shell" dir="rtl">
      <header className="cb-header">
        <div className="cb-header__left">
          <div className="cb-title">Mentalica Chat</div>
          <div className="cb-subtitle">
            Flow session • {chatId ? `chatId: ${chatId}` : "starting..."}
          </div>
        </div>

        <div className="cb-header__right">
          <button
            className="cb-iconBtn"
            onClick={() => window.location.reload()}
            title="רענון"
          >
            ↻
          </button>
        </div>
      </header>

      {error && (
        <div className="cb-alert">
          <div className="cb-alert__title">שגיאה</div>
          <div className="cb-alert__text">{error}</div>
          <button className="cb-btn cb-btn--ghost" onClick={boot} disabled={loading}>
            נסי שוב
          </button>
        </div>
      )}

      <main className="cb-main" ref={listRef}>
        <div className="cb-rail">
          {messages.map((m) => (
            <MessageBubble key={m.id} m={m} />
          ))}

          {loading && (
            <div className="cb-row cb-row--bot">
              <div className="cb-bubble cb-bubble--bot cb-bubble--typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="cb-footer">
        {/* CHOICE */}
        {actionType === "choice" && (
          <ChoiceGrid
            options={options}
            disabled={loading}
            onChoose={onChoose}
          />
        )}

        {/* OPEN QUESTION */}
        {actionType === "openQuestion" && (
          <Composer disabled={loading} onSend={onSendText} />
        )}

        {/* MESSAGE */}
        {actionType === "message" && (
          <div className="cb-footerRow">
            <button className="cb-btn cb-btn--primary" onClick={onContinue} disabled={loading}>
              המשך
            </button>
          </div>
        )}

        {/* LINK */}
        {actionType === "link" && (
          <LinkCard action={currentAction} onContinue={onContinue} disabled={loading} />
        )}

        {/* UPLOAD placeholders */}
        {(actionType === "uploadImage" || actionType === "uploadFile") && (
          <UploadCard action={currentAction} onContinue={onContinue} disabled={loading} />
        )}

        {/* END */}
        {actionType === "endConversation" && (
          <div className="cb-footerRow">
            <button className="cb-btn cb-btn--primary" onClick={() => window.location.reload()}>
              שיחה חדשה
            </button>
          </div>
        )}

        {/* FALLBACK */}
        {!actionType && (
          <div className="cb-footerRow">
            <button className="cb-btn cb-btn--primary" onClick={boot} disabled={loading}>
              התחל
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}

function MessageBubble({ m }) {
  const isUser = m.role === "user";
  return (
    <div className={`cb-row ${isUser ? "cb-row--user" : "cb-row--bot"}`}>
      <div className={`cb-bubble ${isUser ? "cb-bubble--user" : "cb-bubble--bot"}`}>
        {m.text}
      </div>
    </div>
  );
}

function Composer({ disabled, onSend }) {
  const [text, setText] = useState("");
  return (
    <div className="cb-composer">
      <input
        className="cb-input"
        value={text}
        disabled={disabled}
        placeholder="כתבי כאן…"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            const v = text;
            setText("");
            onSend(v);
          }
        }}
      />
      <button
        className="cb-btn cb-btn--primary"
        disabled={disabled || !text.trim()}
        onClick={() => {
          const v = text;
          setText("");
          onSend(v);
        }}
      >
        שלח
      </button>
    </div>
  );
}

function ChoiceGrid({ options, disabled, onChoose }) {
  if (!options?.length) {
    return <div className="cb-hint">אין options ב־content.options</div>;
  }
  return (
    <div className="cb-choices">
      {options.map((opt) => {
        const id = typeof opt === "string" ? opt : opt.id;
        const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id);
        return (
          <button
            key={id}
            className="cb-choiceBtn"
            disabled={disabled}
            onClick={() => onChoose(opt)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function LinkCard({ action, onContinue, disabled }) {
  const c = action?.content || {};
  const text = c.text || c.question || "קישור";
  const url = c.url;

  return (
    <div className="cb-card">
      <div className="cb-card__title">{text}</div>

      {url ? (
        <a className="cb-linkBtn" href={url} target="_blank" rel="noreferrer">
          פתח קישור
        </a>
      ) : (
        <div className="cb-hint">אין URL בקונטנט</div>
      )}

      <button className="cb-btn cb-btn--primary" onClick={onContinue} disabled={disabled}>
        המשך
      </button>
    </div>
  );
}

function UploadCard({ action, onContinue, disabled }) {
  const c = action?.content || {};
  const caption = c.caption || c.text || "העלאה";
  const imgUrl = c.imageUrl;

  return (
    <div className="cb-card">
      <div className="cb-card__title">{caption}</div>

      {imgUrl && (
        <div className="cb-imageWrap">
          <img className="cb-image" src={imgUrl} alt="upload prompt" />
        </div>
      )}

      <div className="cb-hint">
        עדיין לא מחובר Upload בפרונט. בהמשך נחבר `/api/attachments/upload` ונשלח ל־answerAction:
        {" { attachmentId, url, kind }"}
      </div>

      <button className="cb-btn cb-btn--primary" onClick={onContinue} disabled={disabled}>
        דלג/המשך
      </button>
    </div>
  );
}
