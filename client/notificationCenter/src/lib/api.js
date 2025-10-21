export const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/notification/api";

export async function getEnums() {
  const r = await fetch(`${API_BASE}/enums`);
  if (!r.ok) throw new Error("failed to fetch enums");
  return r.json();
}

export async function createMessage(payload) {
  const r = await fetch(`${API_BASE}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await r.json();
  if (!r.ok)
    throw new Error(
      data?.errors
        ? JSON.stringify(data.errors)
        : data?.error || "create failed"
    );
  return data;
}

export async function getMessage(id) {
  const r = await fetch(`${API_BASE}/messages/${id}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error || "not found");
  return data;
}

export async function getMessageByShort(shortId) {
  const r = await fetch(`${API_BASE}/messages/by-short/${shortId}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error || "not found");
  return data;
}

export async function getThread(id) {
  const r = await fetch(`${API_BASE}/threads/${id}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error || "not found");
  return data;
}

export async function listTemplates() {
  const r = await fetch(`${API_BASE}/templates`);
  if (!r.ok) throw new Error("failed to fetch templates");
  return r.json();
}

export async function getTemplates() {
  const r = await fetch(`${API_BASE}/templates`);
  if (!r.ok) throw new Error("failed to fetch templates");
  return r.json(); // מחזיר מערך תבניות כמו { key, title, body, channel, module, type, typeCode }
}

export async function getTemplateByKey(key) {
  const r = await fetch(
    `${API_BASE}/templates/by-key/${encodeURIComponent(key)}`
  );
  if (!r.ok) throw new Error("template not found");
  return r.json();
}

// export async function getTemplateByKey(key) {
//   const list = await listTemplates();
//   return list.find((t) => t.key === key) || null;
// }

//עבור preview לפני שליחה במסך שליחת הודעה
export async function renderTemplate(templateKey, payload = {}) {
  const r = await fetch(`${API_BASE}/templates/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ templateKey, payload }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error || "render failed");
  return data; // { title, bodyHtml }
}
