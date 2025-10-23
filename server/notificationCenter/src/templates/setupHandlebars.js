//רישום partials/helpers
const fs = require("fs/promises"); //מאפשר עבודה עם מערכת הקבצים בצורה אסינכרונית (קריאה/רישום).
const path = require("path");
const Handlebars = require("handlebars"); //מנוע התבניות עצמו.

let registerHelpers = null;
try {
  registerHelpers = require("./helpers"); // אופציונלי
} catch {}

let initialized = false;

// בודקת אם בתיקייה הנתונה יש קבצי .hbs.
// כל קובץ כזה נטען כתבנית partial, שניתן לשלב בתבניות אחרות עם {{> partialName}}.
// אם הצליחה לרשום partials, כותבת הודעה ללוג.
// אם אין תיקייה או יש שגיאה בקריאה – פשוט מתעלמת (כדי לא להפסיק את התהליך).
async function registerPartialsFrom(dir) {
  try {
    const files = await fs.readdir(dir);
    const hbs = files.filter((f) => f.endsWith(".hbs"));
    for (const f of hbs) {
      const name = path.basename(f, ".hbs");
      const tpl = await fs.readFile(path.join(dir, f), "utf8");
      Handlebars.registerPartial(name, tpl);
    }
    if (hbs.length) {
      console.log("[handlebars] partials registered from", dir, "=>", hbs);
    }
  } catch {
    // אין תיקיה/קבצים – מתעלמים בשקט
  }
}

async function setupHandlebars() {
  if (initialized) return; //אם מדובר בהרצה לא ראשונה - יוצא מיד

  if (typeof registerHelpers === "function") {
    registerHelpers(Handlebars);
  } else {
    Handlebars.registerHelper("year", () => new Date().getFullYear());
  }

  // __dirname כאן הוא  server/notificationCenter/src/templates
  //חיפוש אחר קבצי partials
  const candidates = [
    path.join(__dirname, "partials"),
    path.join(__dirname, "..", "partials"),
  ];

  for (const dir of candidates) {
    await registerPartialsFrom(dir);
  }

  initialized = true;
}

module.exports = setupHandlebars;
