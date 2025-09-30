// server/notificationCenter/src/templates/setupHandlebars.js
const fs = require("fs/promises");
const path = require("path");
const Handlebars = require("handlebars");

let registerHelpers = null;
try {
  registerHelpers = require("./helpers"); // אופציונלי
} catch {}

let initialized = false;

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
  if (initialized) return;

  if (typeof registerHelpers === "function") {
    registerHelpers(Handlebars);
  } else {
    Handlebars.registerHelper("year", () => new Date().getFullYear());
  }

  // __dirname כאן הוא  server/notificationCenter/src/templates
  const candidates = [
    path.join(__dirname, "partials"), // src/templates/partials
    path.join(__dirname, "..", "partials"), // src/partials  ← אצלך זה הנתיב בפועל
  ];

  for (const dir of candidates) {
    await registerPartialsFrom(dir);
  }

  initialized = true;
}

module.exports = setupHandlebars;
