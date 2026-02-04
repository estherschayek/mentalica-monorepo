import { useEffect, useMemo, useState } from "react";
import {
  createMessage,
  getEnums,
  getTemplateByKey,
  getTemplates,
  renderTemplate,
} from "../lib/api";

const strictE164Re = /^\+[1-9]\d{7,14}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FALLBACK_MODULES = [
  "therapists",
  "users",
  "video_calls",
  "group_calls",
  "site",
];
const FALLBACK_TYPES = [
  {
    code: "user_register_confirm",
    label: "אישור רישום משתמש",
    module: "users",
  },
  {
    code: "therapist_register_confirm",
    label: "אישור רישום מטפל",
    module: "therapists",
  },
  {
    code: "video_session_reminder",
    label: "תזכורת לשיחת וידאו",
    module: "video_calls",
  },
  {
    code: "group_session_invite",
    label: "זימון לשיחה קבוצתית",
    module: "group_calls",
  },
  { code: "site_to_user", label: "הודעה מהאתר למשתמש", module: "site" },
];

export default function SendMessage() {
  const [enums, setEnums] = useState({
    modules: FALLBACK_MODULES,
    channels: ["email", "sms", "in_app"],
    types: FALLBACK_TYPES,
  });

  const [form, setForm] = useState({
    module: "users",
    typeCode: "user_register_confirm",
    type: "register",
    channel: "email",
    targetEmail: "",
    therapistCode: "",
    userCode: "",
    sendAt: "",
    templateKey: "therapist_register_confirm",
    payload: { phoneE164: "" },

    // עבור שרשור/הודעות קשורות
    threadId: "",
    relatedIdsCsv: "", // טקסט, נפרק למערך לפני שליחה
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [tplFields, setTplFields] = useState([]); // ['userName','sessionDate', ...]
  const [tplLoading, setTplLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [payloadKeys, setPayloadKeys] = useState([]);
  const [preview, setPreview] = useState(null);
  const [pbusy, setPbusy] = useState(false);
  const [perror, setPerror] = useState("");
  const [fieldErrors, setFieldErrors] = useState({}); // { [fieldPath]: 'message' } עבור נתוני תבנית

  // URL תקין עם http/https והוסט תקין
  function isValidHttpUrl(s) {
    try {
      const u = new URL(s);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }

  function extractPlaceholders(str) {
    const re = /{{\s*([a-zA-Z0-9_]+)\s*}}/g;
    const set = new Set();
    let m;
    while ((m = re.exec(str))) set.add(m[1]);
    return [...set];
  }

  useEffect(() => {
    (async () => {
      try {
        setEnums(await getEnums());
      } catch (e) {
        console.warn("enums fallback", e);
      }
    })();
  }, []);

  //עבור טעינת תבנית
  useEffect(() => {
    (async () => setTemplates(await getTemplates()))();
  }, []);

  //כדי שהשדות ב“נתוני תבנית” יתעדכנו לפי הבחירה:
  useEffect(() => {
    const t = templates.find((x) => x.key === form.templateKey);
    if (!t) return;
    const keys = extractPlaceholders(`${t.title || ""} ${t.body || ""}`);
    // את יכולה לאתחל/לעדכן form.payload לפי keys:
    setForm((prev) => ({
      ...prev,
      payload: Object.fromEntries(
        keys.map((k) => [k, prev.payload?.[k] || ""])
      ),
    }));
  }, [templates, form.templateKey]);

  useEffect(() => {
    (async () => {
      if (!form.templateKey) {
        setTplFields([]);
        return;
      }
      try {
        setTplLoading(true);
        const tpl = await getTemplateByKey(form.templateKey);
        if (!tpl) {
          setTplFields([]);
          return;
        }
        const fields = [
          ...extractFieldsFromHandlebars(tpl.title),
          ...extractFieldsFromHandlebars(tpl.body),
        ];
        // איחוד ושמירה
        setTplFields(Array.from(new Set(fields)));
      } catch (e) {
        console.warn("load template failed", e);
        setTplFields([]);
      } finally {
        setTplLoading(false);
      }
    })();
  }, [form.templateKey]);

  //נבחר את רשימת הסוגים לפי המודול שנבחר
  const typesForModule = useMemo(
    () => enums.types.filter((t) => t.module === form.module),
    [enums.types, form.module]
  );

  useEffect(() => {
    if (!typesForModule.length) {
      // אין תבניות למודול – איפוס מלא
      setForm((prev) => ({
        ...prev,
        typeCode: next.code,
        type: next.label,
        templateKey: next.templateKey,
        channel: next.channel || prev.channel,
        payload: {}, //איפוס
      }));
      setPayloadKeys([]);
      return;
    }
    const next = typesForModule[0]; // ברירת מחדל הראשונה
    setForm((prev) => ({
      ...prev,
      typeCode: next.code,
      type: next.label,
      templateKey: next.templateKey,
      channel: next.channel || prev.channel,
      payload: {},
    }));
  }, [form.module, typesForModule.length]); // ← מתרענן בכל מעבר מודול

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      if (form.channel === "email" && !emailRe.test(form.targetEmail))
        throw new Error("האימייל יעד אינו תקין");
      if (
        form.channel === "sms" &&
        !strictE164Re.test(form.payload.phoneE164 || "")
      )
        throw new Error("מספר טלפון חייב להיות בפורמט E.164");
      // לפני createMessage(payload) ב-onSubmit – ניקוי/המרה:
      const payload = { ...form };

      // relatedIds
      if (payload.relatedIdsCsv) {
        payload.relatedIds = payload.relatedIdsCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      delete payload.relatedIdsCsv;

      // if (payload.payloadJson) {
      //   let parsed;
      //   try {
      //     parsed = JSON.parse(payload.payloadJson);
      //   } catch {
      //     throw new Error("payload JSON לא תקין");
      //   }
      //   // מיזוג עם payload קיים (למשל phoneE164), בלי לדרוס
      //   payload.payload = { ...(payload.payload || {}), ...parsed };
      //   delete payload.payloadJson;
      // }

      // ניקוי payload ריק (רשות)
      if (
        payload.payload &&
        typeof payload.payload === "object" &&
        Object.keys(payload.payload).length === 0
      ) {
        delete payload.payload;
      }

      // sendAt ל-ISO או להסרה
      if (payload.sendAt) {
        const dt =
          payload.sendAt.length === 16
            ? payload.sendAt + ":00"
            : payload.sendAt;
        payload.sendAt = new Date(dt).toISOString();
      } else {
        delete payload.sendAt;
      }

      // אם אינם נדרשים – למחוק:
      [
        "targetEmail",
        "templateKey",
        "therapistCode",
        "userCode",
        "threadId",
      ].forEach((k) => {
        if (!payload[k]) delete payload[k];
      });
      if (payload.channel !== "email") delete payload.targetEmail;

      const res = await createMessage(payload);
      setResult(res);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  }

  async function onPreview() {
    try {
      setPbusy(true);
      setPerror("");
      setPreview(null);
      if (!form.templateKey) throw new Error("no templateKey");
      // שולחת רק templateKey + payload
      const res = await renderTemplate(form.templateKey, form.payload || {});
      setPreview(res); // {title, bodyHtml}
    } catch (e) {
      setPerror(e.message || String(e));
    } finally {
      setPbusy(false);
    }
  }

  function extractFieldsFromHandlebars(str) {
    if (!str) return [];
    const re = /{{\s*([#\/>]|else)?\s*([\w.]+)(?:\s+[^}]*)?}}/g;
    const out = new Set();
    let m;
    while ((m = re.exec(str))) {
      const prefix = m[1];
      const name = m[2];
      if (prefix || name === "else") continue; // דלגי על #if/#each/else וכד'
      // ניקוי עזר/מסלול לא לגיטימי
      if (!/^[A-Za-z0-9_.]+$/.test(name)) continue;
      out.add(name);
    }
    return Array.from(out);
  }

  function getDeep(obj, path) {
    return (path || "")
      .split(".")
      .reduce((o, k) => (o && o[k] != null ? o[k] : ""), obj);
  }
  function setDeep(obj, path, val) {
    const parts = (path || "").split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (typeof cur[k] !== "object" || cur[k] === null) cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  return (
    <div style={{ maxWidth: 780, margin: "24px auto", padding: 16 }}>
      <h2>שליחת הודעה</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>מודול: </label>
          <select name="module" value={form.module} onChange={onChange}>
            {enums.modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>סוג הודעה: </label>
          <select
            name="typeCode"
            value={form.typeCode}
            onChange={(e) => {
              const next = typesForModule.find(
                (t) => t.code === e.target.value
              );
              setForm((prev) => ({
                ...prev,
                typeCode: next.code,
                type: next.label,
                templateKey: next.templateKey,
                channel: next.channel || prev.channel,
                payload: {}, // איפוס כדי שלא יישמרו ערכים ישנים
              }));
            }}
          >
            {typesForModule.length === 0 ? (
              <option value="" disabled>
                אין סוגים למודול זה
              </option>
            ) : (
              typesForModule.map((t) => (
                <option key={`${t.module}:${t.code}`} value={t.code}>
                  {t.label}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label>ערוץ: </label>
          <select name="channel" value={form.channel} onChange={onChange}>
            {enums.channels.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {form.channel === "email" && (
          <div>
            <label>אימייל יעד: </label>
            <input
              name="targetEmail"
              value={form.targetEmail}
              onChange={onChange}
              placeholder="user@example.com"
            />
          </div>
        )}
        {form.channel === "sms" && (
          <div>
            <label>טלפון (E.164): </label>
            <input
              value={form.payload.phoneE164 ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  payload: { ...p.payload, phoneE164: e.target.value },
                }))
              }
              placeholder="+972531234567"
            />
          </div>
        )}
        <div>
          <label>therapistCode: </label>
          <input
            name="therapistCode"
            value={form.therapistCode}
            onChange={onChange}
          />
        </div>
        <div>
          <label>userCode: </label>
          <input name="userCode" value={form.userCode} onChange={onChange} />
        </div>
        <div>
          <label>templateKey: </label>
          <input
            name="templateKey"
            value={form.templateKey}
            readOnly
            onChange={onChange}
            placeholder="therapist_register_confirm"
          />
        </div>

        <div>
          <label>sendAt (אופציונלי): </label>
          <input
            name="sendAt"
            value={form.sendAt}
            onChange={onChange}
            type="datetime-local"
          />
        </div>
        {/* סעיף 8: שרשור */}
        <fieldset style={{ marginTop: 16 }}>
          <legend>שרשור (אופציונלי)</legend>
          <div>
            <label>threadId: </label>
            <input
              name="threadId"
              value={form.threadId}
              onChange={onChange}
              placeholder="ObjectId של הודעת השורש/אב"
            />
          </div>
          <div>
            <label>relatedIds (CSV): </label>
            <input
              name="relatedIdsCsv"
              value={form.relatedIdsCsv || ""}
              onChange={onChange}
              placeholder="id1,id2,id3"
            />
          </div>
        </fieldset>
        {tplFields.length > 0 && (
          <fieldset style={{ marginTop: 16 }}>
            <legend>נתוני תבנית</legend>
            {tplLoading && <div>טוען שדות…</div>}
            {!tplLoading &&
              tplFields.map((name) => {
                const value = getDeep(form.payload || {}, name);
                const isUrlField = name.toLowerCase().includes("url");
                const err = fieldErrors[name];

                return (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <label style={{ minWidth: 180 }}>
                      <code>{name}</code>
                    </label>

                    <div style={{ flex: 1 }}>
                      <input
                        value={value}
                        onChange={(e) => {
                          const v = e.target.value;

                          // עדכון הערך במבנה nested
                          setForm((p) => {
                            const next = {
                              ...p,
                              payload: { ...(p.payload || {}) },
                            };
                            setDeep(next.payload, name, v);
                            return next;
                          });

                          // ולידציה בזמן הקלדה
                          setFieldErrors((errs) => {
                            const copy = { ...errs };
                            if (!v?.trim()) {
                              copy[name] = "שדה זה חובה";
                            } else if (isUrlField && !isValidHttpUrl(v)) {
                              copy[name] =
                                "יש להזין כתובת URL תקינה (http/https)";
                            } else {
                              delete copy[name];
                            }
                            return copy;
                          });
                        }}
                        onBlur={(e) => {
                          const v = e.target.value;
                          setFieldErrors((errs) => {
                            const copy = { ...errs };
                            if (!v?.trim()) {
                              copy[name] = "שדה זה חובה";
                            } else if (isUrlField && !isValidHttpUrl(v)) {
                              copy[name] =
                                "יש להזין כתובת URL תקינה (http/https)";
                            } else {
                              delete copy[name];
                            }
                            return copy;
                          });
                        }}
                        placeholder={
                          isUrlField ? "https://example.com/path" : "הכנסי ערך"
                        }
                        style={{
                          width: "100%",
                          borderColor: err ? "crimson" : undefined,
                          outlineColor: err ? "crimson" : undefined,
                        }}
                      />
                      {err && (
                        <small
                          style={{
                            color: "crimson",
                            display: "block",
                            marginTop: 4,
                          }}
                        >
                          {err}
                        </small>
                      )}
                    </div>
                  </div>
                );
              })}
          </fieldset>
        )}
        <button disabled={busy} type="submit">
          {busy ? "שולח…" : "שלח הודעה"}
        </button>

        <button
          type="button"
          disabled={
            pbusy ||
            !form.templateKey ||
            tplFields.some((f) => !getDeep(form.payload, f)?.trim()) ||
            (tplFields.some((f) => fieldErrors[f]) && ( // אין שגיאות
              <p style={{ color: "crimson", marginTop: 6 }}>
                יש למלא את כל נתוני התבנית בלי שגיאות לפני תצוגה מקדימה
              </p>
            ))
          }
          onClick={onPreview}
        >
          {pbusy ? "טוען תצוגה…" : "תצוגה מקדימה"}
        </button>

        {perror && <p style={{ color: "crimson" }}>{perror}</p>}
        {preview && (
          <div style={{ marginTop: 16, border: "1px solid #ddd", padding: 12 }}>
            <h4>כותרת:</h4>
            <div>{preview.title}</div>
            <h4 style={{ marginTop: 8 }}>תוכן:</h4>
            <div dangerouslySetInnerHTML={{ __html: preview.bodyHtml }} />
          </div>
        )}
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {result && (
        <pre style={{ background: "#f5f5f5", padding: 12, marginTop: 12 }}>
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
