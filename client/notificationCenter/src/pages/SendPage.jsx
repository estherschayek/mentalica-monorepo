import { useMemo, useState } from "react";

// בסיס ה־API: מכוון לשורש /notification (הנתיב בפוסט: /notification/notifications)
const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3011/notification";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const e164Re = /^\+?[1-9]\d{7,14}$/;

const MODULES = ["users", "therapists", "video", "groups", "site"];
const MESSAGE_KINDS = ["system_alert", "group_invite", "generic_notice"];

export default function SendPage() {
  const [form, setForm] = useState({
    // לוגיקה כללית
    createdBy: "system",
    direction: "outgoing",
    channel: "email", // email | sms | push | inapp
    module: "users",
    type: "reminder_user_session",

    // שיוכים (מוזנים מהקשר/מהקוד – לא ע"י המשתמש במסך)
    userCode: "",
    therapistCode: "",

    // נמענים
    toEmails: "test@example.com",
    toPhones: "",
    recipients: "",

    // תוכן
    useTemplate: false,
    title: "בדיקת הודעה",
    content: "שלום!",
    templateId: "",
    payload: "", // JSON כטקסט

    // תזמון וניסיונות
    sendAt: "", // datetime-local
    backoffMs: 3000,
    priority: "normal", // low | normal | high
  });

  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const showEmail = form.channel === "email";
  const showSMS = form.channel === "sms";
  const showPushApp = form.channel === "push" || form.channel === "inapp";
  const showTitle =
    form.channel === "email" ||
    form.channel === "push" ||
    form.channel === "inapp";

  const canSubmit = useMemo(() => {
    if (form.direction !== "outgoing") return false;

    const emails = splitList(form.toEmails);
    const phones = splitList(form.toPhones);
    const recips = splitList(form.recipients);

    // אימות תבנית/תוכן
    const hasContent = !!form.content.trim();
    const hasTemplate = !!form.templateId.trim();
    const contentOrTpl = form.useTemplate ? hasTemplate : hasContent;

    if (showEmail) {
      if (!emails.length) return false;
      if (!emails.every((e) => emailRe.test(e))) return false;
      if (!contentOrTpl) return false;
    }

    if (showSMS) {
      if (!phones.length) return false;
      if (!phones.every((p) => e164Re.test(p))) return false;
      // ב-SMS בדרך כלל חייבים content (אם תרצי לתמוך בתבניות ל-SMS — הורידי את התנאי)
      if (!hasContent) return false;
    }

    if (showPushApp) {
      if (!recips.length) return false;
      if (!contentOrTpl) return false;
    }

    return true;
  }, [form, showEmail, showSMS, showPushApp]);

  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      // חישוב delayMs אם נבחר sendAt
      let delayMs;
      if (form.sendAt) {
        const dt = new Date(form.sendAt).getTime();
        delayMs = Math.max(0, dt - Date.now());
      }

      // בניית payload לפי הערוץ
      const payload = {
        createdBy: "system",
        direction: "outgoing",
        channel: form.channel,
        module: form.module,
        type: form.type,

        // נמענים
        toEmails: showEmail ? splitList(form.toEmails) : undefined,
        toPhones: showSMS ? splitList(form.toPhones) : undefined,
        recipients: showPushApp ? splitList(form.recipients) : undefined,

        // שיוכים (נכנסים רק אם הוזנו מבחוץ/מהקשר)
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

      // ניקוי undefined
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

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>שליחת הודעה</h3>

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
                {MODULES.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>

            <label>
              Type
              <select name="type" value={form.type} onChange={onChange}>
                {MESSAGE_KINDS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>

          {/* שדות שיוך הוסרו מה־UI לבקשתך */}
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
              To Phones (E.164, מופרד בפסיקים)
              <input
                name="toPhones"
                value={form.toPhones}
                onChange={onChange}
                placeholder="+9725..., +9725..."
              />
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
              {/* {payloadJsonError && (
                <div className="alert">{payloadJsonError}</div>
              )} */}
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

        {/* טכני/אודיט
        <fieldset style={{ marginBottom: 16 }}>
          <legend>טכני</legend>
          <div className="row cols-3">
            <label>
              Created By
              <input
                name="createdBy"
                value={form.createdBy}
                onChange={onChange}
                placeholder="system / admin"
              />
            </label>
          </div>
        </fieldset> */}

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

        <button disabled={!canSubmit || loading}>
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

function parseJSONorNull(s) {
  if (!s || !s.trim()) return undefined;
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}
