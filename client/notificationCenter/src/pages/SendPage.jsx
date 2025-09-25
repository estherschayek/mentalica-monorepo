// ===============================
// File: src/pages/SendPage.jsx
// מסך "שליחת הודעה" – enums + Templates + Locked Fields + Preview + E.164
// ===============================
import { useMemo, useState, useEffect } from "react";

const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/notification";

// ולידציות בסיסיות
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strictE164Re = /^\+[1-9]\d{7,14}$/;

// Fallbacks אם השרת לא מחזיר enums/תבניות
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
const FALLBACK_TEMPLATES = [
  {
    id: "email.session_reminder.v1",
    name: "מייל - תזכורת פגישה",
    channel: "email",
    module: "users",
    type: "session_reminder",
    requiredFields: ["firstName", "when", "zoomUrl"],
    examplePayload: {
      firstName: "",
      when: "",
      zoomUrl: "",
    },
  },
];

export default function SendPage() {
  // מצב טופס למשתמש – שדות מערכת/שיוך לא מוצגים (מתמלאים בצד שרת)
  const [form, setForm] = useState({
    channel: "email", // email | sms | push | inapp
    module: "users",
    type: "",

    // נמענים
    toEmails: "test@example.com",
    toPhones: "",
    recipients: "",

    // תוכן
    useTemplate: false,
    title: "בדיקת הודעה",
    content: "",
    templateId: "",

    // תזמון/תור
    sendAt: "",
    backoffMs: 3000,
    priority: "normal", // low | normal | high
  });

  // UI/מצב
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // enums & templates
  const [modules, setModules] = useState(FALLBACK_MODULES);
  const [typesByModule, setTypesByModule] = useState(FALLBACK_TYPES_BY_MODULE);
  const [enumsLoaded, setEnumsLoaded] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);


  // כאן נשמור את ערכי השדות הנדרשים של התבנית (ה”נעולים”)
  const [payloadValues, setPayloadValues] = useState({});

  const [missingRequired, setMissingRequired] = useState([]);


  // טעינת enums (עם Fallback)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/meta/enums`);
        if (!res.ok) throw new Error("bad enums");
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
        // נשאר עם Fallbacks
      } finally {
        if (!cancelled) setEnumsLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // אופציות type לפי module
  const typeOptions = useMemo(
    () => typesByModule[form.module] ?? [],
    [typesByModule, form.module]
  );

  // ודא שתמיד יש type חוקי
  useEffect(() => {
    if (!typeOptions.includes(form.type)) {
      setForm((f) => ({ ...f, type: typeOptions[0] || "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeOptions.join("|")]);

  // טעינת Templates לפי channel/module/type
  useEffect(() => {
    let cancel = false;
    (async () => {
      if (!form.useTemplate) {
        setTemplates([]);
        setPayloadValues({});
        return;
      }
      setTemplatesLoading(true);
      try {
        const q = new URLSearchParams({
          channel: form.channel,
          module: form.module,
          type: form.type,
        }).toString();
        const res = await fetch(`${API_BASE}/meta/templates?${q}`);
        if (!res.ok) throw new Error();
        const list = await res.json();
        if (!cancel) setTemplates(Array.isArray(list) ? list : []);
      } catch {
        if (!cancel) {
          setTemplates(
            FALLBACK_TEMPLATES.filter(
              (t) =>
                t.channel === form.channel &&
                t.module === form.module &&
                t.type === form.type
            )
          );
        }
      } finally {
        if (!cancel) setTemplatesLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [form.useTemplate, form.channel, form.module, form.type]);

  // ודא templateId חוקי כשמתחלפות תבניות + אפס/קבע דוגמה ל־payloadValues
  useEffect(() => {
    if (!form.useTemplate) return;
    const ids = templates.map((t) => t.id);
    const first = ids[0] || "";
    setForm((f) => ({
      ...f,
      templateId: ids.includes(f.templateId) ? f.templateId : first,
    }));

    // אם יש examplePayload לתבנית הנבחרת – נטען אותו כברירת מחדל
    const tpl = templates.find(
      (t) => t.id === (ids.includes(form.templateId) ? form.templateId : first)
    );
    setPayloadValues(tpl?.examplePayload ? { ...tpl.examplePayload } : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templates.map((t) => t.id).join("|"), form.useTemplate]);

  // flags להצגה
  const showEmail = form.channel === "email";
  const showSMS = form.channel === "sms";
  const showPushApp = form.channel === "push" || form.channel === "inapp";
  const showTitle =
    form.channel === "email" ||
    form.channel === "push" ||
    form.channel === "inapp";

  // ולידציות + requiredFields מתבנית (ללא JSON חופשי)
  const canSubmit = useMemo(() => {
    const emails = splitList(form.toEmails);
    const phones = splitList(form.toPhones)
      .map(normalizePhoneToE164)
      .filter(Boolean);
    const recips = splitList(form.recipients);

    const hasContent = !!form.content.trim();
    const hasTemplate = !!form.templateId.trim();
    const contentOrTpl = form.useTemplate ? hasTemplate : hasContent;

    if (!typeOptions.includes(form.type)) return false;

    if (showEmail) {
      if (!emails.length || !emails.every((e) => emailRe.test(e))) return false;
      if (!contentOrTpl) return false;
    }
    if (showSMS) {
      if (!phones.length || !phones.every((p) => strictE164Re.test(p)))
        return false;
      if (!hasContent) return false; // SMS דורש content
    }
    if (showPushApp) {
      if (!recips.length) return false;
      if (!contentOrTpl) return false;
    }

    // אם בתבנית – בדוק requiredFields מול payloadValues (לא JSON טקסטואלי)
    if (form.useTemplate) {
      const tpl = templates.find((t) => t.id === form.templateId);
      if (tpl?.requiredFields?.length) {
        const miss = tpl.requiredFields.filter(
          (k) => !hasPathValue(payloadValues, k)
        );
        setMissingRequired(miss); //נשמור להצגה 
        if (miss.length) return false; //חוסם שליחה
      }else{
        setMissingRequired([]);
      }
    }else{
      setMissingRequired([]);
    }

    return true;
  }, [
    form,
    showEmail,
    showSMS,
    showPushApp,
    typeOptions,
    templates,
    payloadValues,
  ]);

  // שינויי קלט
  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  // Preview
  async function onPreview() {
    setError(null);
    try {
      if (form.useTemplate && form.templateId) {
        const body = {
          channel: form.channel,
          templateId: form.templateId,
          payload: payloadValues, // כאן – הערכים ה"נעולים"
          title: showTitle ? form.title || undefined : undefined,
        };
        const res = await fetch(`${API_BASE}/meta/templates/render`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Preview failed");
        alertPreview(data.html || data.text || JSON.stringify(data));
      } else {
        if (!form.content.trim()) throw new Error("אין תוכן להצגה");
        alertPreview(form.content.trim());
      }
    } catch (e) {
      setError(e.message);
    }
  }

  // שליחה
  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      // delayMs מסendAt
      let delayMs;
      if (form.sendAt) {
        const dt = new Date(form.sendAt).getTime();
        delayMs = Math.max(0, dt - Date.now());
      }

      const toEmails = showEmail ? splitList(form.toEmails) : undefined;
      const toPhones = showSMS
        ? splitList(form.toPhones).map(normalizePhoneToE164).filter(Boolean)
        : undefined;
      const recipients = showPushApp ? splitList(form.recipients) : undefined;

      const payload = {
        createdBy: "system",
        direction: "outgoing",
        channel: form.channel,
        module: form.module,
        type: form.type,

        toEmails,
        toPhones,
        recipients,

        title: showTitle && form.title.trim() ? form.title.trim() : undefined,
        content:
          !form.useTemplate && form.content.trim()
            ? form.content.trim()
            : undefined,
        templateId:
          form.useTemplate && form.templateId.trim()
            ? form.templateId.trim()
            : undefined,
        // אם תבנית – שולחים את payloadValues; אחרת אין payload (או שתוסיפי שדה נפרד אם תרצי)
        payload: form.useTemplate ? payloadValues : undefined,

        delayMs: typeof delayMs === "number" ? delayMs : undefined,
        backoffMs: form.backoffMs !== "" ? Number(form.backoffMs) : undefined,
        priority: form.priority || "normal",
      };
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

  // UI
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>שליחת הודעה</h3>

      {!enumsLoaded && (
        <div className="alert" style={{ marginBottom: 12 }}>
          טוען אפשרויות… (Modules & Types)
        </div>
      )}

      <form onSubmit={onSubmit}>
        {/* בסיס */}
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
                יומר אוטומטית ל-E.164 (053-… ⇒ +97253-…)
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

        {/* תוכן/תבנית */}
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
              <input name="title" value={form.title} onChange={onChange} />
            </label>
          )}

          {!form.useTemplate && (
            <label>
              Content
              <textarea
                name="content"
                value={form.content}
                onChange={onChange}
              />
            </label>
          )}

          {form.useTemplate && (
            <>
              <label>
                Template
                <select
                  name="templateId"
                  value={form.templateId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((f) => ({ ...f, templateId: val }));
                    const tpl = templates.find((t) => t.id === val);
                    setPayloadValues(
                      tpl?.examplePayload ? { ...tpl.examplePayload } : {}
                    );
                  }}
                  disabled={templatesLoading || !templates.length}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name || t.id}
                    </option>
                  ))}
                </select>
                {templatesLoading && (
                  <small style={{ marginInlineStart: 8 }}>טוען…</small>
                )}
              </label>

              {/* שדות חובה - “נעולים” לפי שמות התבנית */}
              {(() => {
                const tpl = templates.find((t) => t.id === form.templateId);
                if (!tpl) return null;
                return (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ marginBottom: 6 }}>
                      <small>שדות נדרשים:</small>{" "}
                      {tpl.requiredFields?.length ? (
                        tpl.requiredFields.map((f) => (
                          <code key={f} style={{ marginInlineEnd: 6 }}>
                            {f}
                          </code>
                        ))
                      ) : (
                        <small>(אין דרישות ספציפיות)</small>
                      )}
                    </div>

                    {tpl.requiredFields?.map((f) => (
                      <label key={f} style={{ display: "block" }}>
                        {f}
                        <input
                          value={payloadValues[f] ?? ""}
                          onChange={(e) =>
                            setPayloadValues((prev) => ({
                              ...prev,
                              [f]: e.target.value,
                            }))
                          }
                          placeholder={tpl.examplePayload?.[f] ?? ""}
                        />
                      </label>
                    ))}

                    {/* תצוגה מקדימה READONLY של ה־JSON שנשלח */}
                    <label style={{ marginTop: 10, display: "block" }}>
                      Payload (Preview)
                      <textarea
                        readOnly
                        value={JSON.stringify(payloadValues, null, 2)}
                        style={{ fontFamily: "monospace" }}
                      />
                    </label>

                    {tpl.examplePayload && (
                      <button
                        type="button"
                        onClick={() =>
                          setPayloadValues({ ...tpl.examplePayload })
                        }
                        style={{ marginTop: 6 }}
                      >
                        מלא דוגמה
                      </button>
                    )}
                  </div>
                );
              })()}
            </>
          )}

          <div style={{ marginTop: 8 }}>
            <button type="button" onClick={onPreview}>
              תצוגה מקדימה
            </button>
          </div>
        </fieldset>

        {/* תזמון ותור */}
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
function normalizePhoneToE164(raw) {
  if (!raw) return null;
  const digits = String(raw).replace(/[^\d+]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits; // כבר E.164
  const onlyDigits = digits.replace(/\D/g, "");
  if (/^0\d{9}$/.test(onlyDigits)) return "+972" + onlyDigits.slice(1); // ישראל
  if (/^972\d{8,12}$/.test(onlyDigits)) return "+" + onlyDigits;
  return null;
}
// בדיקת קיום שדות גם במסלולים מקוננים (a.b.c)
// function hasPath(obj, path) {
//   return String(path)
//     .split(".")
//     .every((k) => (obj = obj?.[k]) !== undefined);
// }

// מחזיר true רק אם יש ערך קיים ולא-ריק (גם עבור שדות מקוננים a.b.c)
function hasPathValue(obj, path) {
  let cur = obj;
  for (const k of String(path).split(".")) {
    if (cur == null || !(k in cur)) return false;
    cur = cur[k];
  }
  if (cur == null) return false;
  if (typeof cur === "string") return cur.trim() !== "";
  return true; // מספרים/בוליאני/אובייקטים
}

function alertPreview(content) {
  alert(
    typeof content === "string" ? content : JSON.stringify(content, null, 2)
  );
}
