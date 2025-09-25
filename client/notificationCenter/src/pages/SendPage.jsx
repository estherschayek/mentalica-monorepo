import { useMemo, useState, useEffect } from "react";

// בסיס ה־API: מכוון לשורש /notification (אפשר להחליף ב־.env)
const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/notification";

// ——— ולידציות בסיסיות ———
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// E.164 קשיח (+XXXXXXXX…), 8–15 ספרות אחרי ה־+
const strictE164Re = /^\+[1-9]\d{7,14}$/;

//(אם השרת לא מחזיר enums)
const FALLBACK_MODULES = ["users", "therapists", "video", "groups", "site"];

const FALLBACK_TYPES_BY_MODULE = {
  users: [
    "user_register_confirm",
    "user_login_verify",
    "request_therapist",
    "therapist_approved",
    "therapist_rejected",
    "session_reminder",
    "feedback_request",
    "group_invite",
    "group_reminder",
  ],
  therapists: [
    "therapist_register_confirm",
    "therapist_login_verify",
    "user_request_received",
    "user_request_rejected",
    "user_request_approved",
    "session_confirm",
    "session_reminder",
    "feedback_request",
  ],
  video: [
    "session_invite",
    "session_reschedule",
    "session_cancel",
    "group_session_invite",
    "group_session_reminder",
  ],
  groups: [
    "group_invite",
    "group_confirm",
    "group_cancel",
    "group_feedback_request",
  ],
  site: [
    "contact_from_user",
    "site_to_user",
    "site_to_therapist",
    "security_alert",
  ],
};

export default function SendPage() {
  //  מצב מסך וטופס
  const [form, setForm] = useState({
    // לוגיקה כללית
    createdBy: "system",
    direction: "outgoing",
    channel: "email", // email | sms | push | inapp
    module: "users",
    type: "",

    // שיוכים (נכנסים מבחוץ/קוד – לא מהמסך)
    userCode: "",
    therapistCode: "",

    // נמענים
    toEmails: "test@example.com",
    toPhones: "",
    recipients: "",

    // תוכן
    useTemplate: false,
    title: "בדיקת הודעה",
    content: "",
    templateId: "",
    payload: "", // JSON כטקסט

    // תזמון וניסיונות
    sendAt: "", // datetime-local
    backoffMs: 3000,
    priority: "normal", // low | normal | high
  });

  const [error, setError] = useState(null); // הודעת שגיאה לתצוגה
  const [result, setResult] = useState(null); // תגובת שרת מוצלחת ({ ok, id, enqueued, jobId })
  const [loading, setLoading] = useState(false);
  const [payloadJsonError, setPayloadJsonError] = useState(null); // שגיאת JSON בזמן אמת

  //  טעינת enums מהשרת (עם Fallback)
  const [modules, setModules] = useState(FALLBACK_MODULES);
  const [typesByModule, setTypesByModule] = useState(FALLBACK_TYPES_BY_MODULE);
  const [enumsLoaded, setEnumsLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadEnums() {
      try {
        const res = await fetch(`${API_BASE}/meta/enums`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const m = json?.enums?.ModuleCode;
        const map = json?.enums?.TypesByModule;
        if (
          !cancelled &&
          Array.isArray(m) &&
          m.length &&
          map &&
          typeof map === "object"
        ) {
          setModules(m);
          setTypesByModule(map);
        }
      } catch {
        // Fallbacks כבר בקוד – אין צורך לשבור את המסך
      } finally {
        if (!cancelled) setEnumsLoaded(true);
      }
    }
    loadEnums();
    return () => {
      cancelled = true;
    };
  }, []);

  // כשיש enums (מהשרת או fallback), ודאי של-form.type יש ערך חוקי
  const typeOptions = useMemo(() => {
    return typesByModule[form.module] ?? [];
  }, [typesByModule, form.module]);

  useEffect(() => {
    if (!typeOptions.includes(form.type)) {
      setForm((f) => ({ ...f, type: typeOptions[0] || "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeOptions.join("|")]); // טריק כדי לירות כשמערך האופציות משתנה

  //  flags להצגה
  const showEmail = form.channel === "email";
  const showSMS = form.channel === "sms";
  const showPushApp = form.channel === "push" || form.channel === "inapp";
  const showTitle =
    form.channel === "email" ||
    form.channel === "push" ||
    form.channel === "inapp";

  //  ולידציה לשליחה + נירמול E.164
  const canSubmit = useMemo(() => {
    if (form.direction !== "outgoing") return false;

    const emails = splitList(form.toEmails);
    const phonesRaw = splitList(form.toPhones);
    const phones = phonesRaw.map(normalizePhoneToE164).filter(Boolean);
    const recips = splitList(form.recipients);

    const hasContent = !!form.content.trim();
    const hasTemplate = !!form.templateId.trim();
    const contentOrTpl = form.useTemplate ? hasTemplate : hasContent;

    if (!typeOptions.includes(form.type)) return false;

    if (showEmail) {
      if (!emails.length) return false;
      if (!emails.every((e) => emailRe.test(e))) return false;
      if (!contentOrTpl) return false;
    }
    if (showSMS) {
      if (!phones.length) return false;
      if (!phones.every((p) => strictE164Re.test(p))) return false; // שולחים רק E.164 אמיתי
      if (!hasContent) return false; // ל‑SMS חובה content
    }
    if (showPushApp) {
      if (!recips.length) return false;
      if (!contentOrTpl) return false;
    }

    // שדה payload – אם מולא, חייב להיות JSON תקין
    if (form.useTemplate && form.payload.trim()) {
      try {
        JSON.parse(form.payload);
        setPayloadJsonError(null);
      } catch (e) {
        setPayloadJsonError("Payload איננו JSON תקין");
        return false;
      }
    } else {
      setPayloadJsonError(null);
    }

    return true;
  }, [form, showEmail, showSMS, showPushApp, typeOptions]);

  //  שינויי קלט
  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  //  שליחה לשרת
  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      // מחשבים delayMs אם נבחר sendAt
      let delayMs;
      if (form.sendAt) {
        const dt = new Date(form.sendAt).getTime();
        delayMs = Math.max(0, dt - Date.now());
      }

      // בניית נמענים לפי הערוץ
      const toEmails = showEmail ? splitList(form.toEmails) : undefined;
      const toPhones = showSMS
        ? splitList(form.toPhones).map(normalizePhoneToE164).filter(Boolean)
        : undefined;
      const recipients = showPushApp ? splitList(form.recipients) : undefined;

      // בניית payload לפי הערוץ
      const payload = {
        createdBy: "system",
        direction: "outgoing",
        channel: form.channel,
        module: form.module,
        type: form.type,

        // נמענים – רק מה שרלוונטי
        toEmails,
        toPhones,
        recipients,

        // שיוכים
        userCode: form.userCode || undefined,
        therapistCode: form.therapistCode || undefined,

        // תוכן/תבנית
        title: showTitle && form.title.trim() ? form.title.trim() : undefined,
        content:
          !form.useTemplate && form.content.trim()
            ? form.content.trim()
            : undefined,
        templateId:
          form.useTemplate && form.templateId.trim()
            ? form.templateId.trim()
            : undefined,
        payload: parseJSONorNull(form.payload),

        // תזמון וניסיונות (BullMQ)
        delayMs: typeof delayMs === "number" ? delayMs : undefined,
        backoffMs: form.backoffMs !== "" ? Number(form.backoffMs) : undefined,
        priority: form.priority || "normal",
      };

      // ניקוי undefined כדי לשלוח רק מה שרלוונטי
      Object.keys(payload).forEach(
        (k) => payload[k] === undefined && delete payload[k]
      );

      const res = await fetch(`${API_BASE}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Server ${res.status}`);

      setResult(data); // { ok, id, enqueued, jobId }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  //  UI
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>שליחת הודעה</h3>

      {!enumsLoaded && (
        <div className="alert" style={{ marginBottom: 12 }}>
          טוען אפשרויות… (Modules & Types)
        </div>
      )}

      <form onSubmit={onSubmit}>
        {/* אזור בסיסי */}
        <fieldset style={{ marginBottom: 16 }}>
          <legend>בסיס</legend>
          <div className="row cols-3">
            <label>
              Channel
              <select name="channel" value={form.channel} onChange={onChange}>
                <option value="email">email</option>
                <option value="sms">sms</option>
                <option value="push">push</option>
                <option value="inapp">inapp</option>
              </select>
            </label>

            <label>
              Module
              <select name="module" value={form.module} onChange={onChange}>
                {modules.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Type
              <select
                name="type"
                value={form.type}
                onChange={onChange}
                disabled={!typeOptions.length}
              >
                {typeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="row cols-3">
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={onChange}>
                <option>low</option>
                <option>normal</option>
                <option>high</option>
              </select>
            </label>
          </div>
        </fieldset>

        {/* נמענים */}
        <fieldset style={{ marginBottom: 16 }}>
          <legend>נמענים</legend>
          {showEmail && (
            <label>
              To Emails (מופרד בפסיקים)
              <input
                name="toEmails"
                value={form.toEmails}
                onChange={onChange}
                placeholder="user@example.com, other@site.com"
              />
            </label>
          )}

          {showSMS && (
            <label>
              To Phones (מופרד בפסיקים)
              <input
                name="toPhones"
                value={form.toPhones}
                onChange={onChange}
                placeholder="050..., +9725..."
              />
              <small style={{ display: "block", opacity: 0.7 }}>
                יומר אוטומטית ל‑E.164 (למשל 053‑... ⇒ +97253‑...)
              </small>
            </label>
          )}

          {showPushApp && (
            <label>
              Recipients (IDs, מופרד בפסיקים)
              <input
                name="recipients"
                value={form.recipients}
                onChange={onChange}
                placeholder="user_42, user_99"
              />
            </label>
          )}
        </fieldset>

        {/* תוכן / תבנית */}
        <fieldset style={{ marginBottom: 16 }}>
          <legend>תוכן</legend>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 8,
            }}
          >
            <input
              type="checkbox"
              name="useTemplate"
              checked={form.useTemplate}
              onChange={onChange}
            />
            שימוש בתבנית (Template)
          </label>

          {showTitle && (
            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={onChange}
                disabled={form.useTemplate && !showTitle}
              />
            </label>
          )}

          {!form.useTemplate && (
            <label>
              Content
              <textarea
                name="content"
                value={form.content}
                onChange={onChange}
                disabled={form.useTemplate}
              />
            </label>
          )}

          {form.useTemplate && (
            <>
              <label>
                Template ID
                <input
                  name="templateId"
                  value={form.templateId}
                  onChange={onChange}
                  placeholder="reminder_template_1"
                />
              </label>

              <label>
                Payload (JSON)
                <textarea
                  name="payload"
                  value={form.payload}
                  onChange={onChange}
                  placeholder='{"firstName":"דוגמה","when":"10:00 מחר"}'
                />
              </label>
              {payloadJsonError && (
                <div className="alert" style={{ color: "crimson" }}>
                  {payloadJsonError}
                </div>
              )}
            </>
          )}
        </fieldset>

        {/* תזמון וניסיונות */}
        <fieldset style={{ marginBottom: 16 }}>
          <legend>תזמון</legend>
          <div className="row cols-2">
            <label>
              Send At (אופציונלי)
              <input
                type="datetime-local"
                name="sendAt"
                value={form.sendAt}
                onChange={onChange}
                dir="ltr"
              />
            </label>

            <label>
              Backoff (ms)
              <input
                type="number"
                min={0}
                name="backoffMs"
                value={form.backoffMs}
                onChange={onChange}
              />
            </label>
          </div>
        </fieldset>

        {error && <div className="alert">שגיאה: {error}</div>}
        {result && (
          <div className="success">
            נוצר: <code>{result.id || result._id}</code>
            {result.enqueued ? (
              <>
                {" "}
                | Job: <code>{result.jobId}</code>
              </>
            ) : null}
          </div>
        )}

        <button disabled={!canSubmit || loading || !enumsLoaded}>
          {loading ? "שולח…" : "שלח"}
        </button>
      </form>
    </div>
  );
}

/* Helpers */
function splitList(s) {
  return (s || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

// נירמול מספרי טלפון ל‑E.164 לפני שליחה לשרת
function normalizePhoneToE164(raw) {
  if (!raw) return null;
  // מוריד רווחים/מקפים/סוגריים
  const digits = String(raw).replace(/[^\d+]/g, "");
  // אם כבר תקין (עם +) – מחזיר כמו שהוא
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;

  // תמיכה במספרי ישראל 0XXXXXXXXX (10 ספרות) → +972XXXXXXXXX (בלי ה־0)
  const onlyDigits = digits.replace(/\D/g, "");
  if (/^0\d{9}$/.test(onlyDigits)) {
    return "+972" + onlyDigits.slice(1);
  }

  // מקרה של 972… בלי +
  if (/^972\d{8,12}$/.test(onlyDigits)) {
    return "+" + onlyDigits;
  }

  // כל מקרה אחר שלא עובר – מחזירים null (ייפול בוalidation)
  return null;
}

function parseJSONorNull(s) {
  if (!s || !s.trim()) return undefined;
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}
