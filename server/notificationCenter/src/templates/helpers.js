// כשצריך עיבוד/פורמט קטן בזמן הרינדור—למשל עיצוב תאריך, חיבור מחרוזות, תנאים פשוטים—נוח לרשום עוזרים
// כך התבנית נשארת נקייה, וכל הלוגיקה החוזרת מרוכזת במקום אחד.
const Handlebars = require("handlebars");

module.exports = function registerHelpers() {
  Handlebars.registerHelper("formatDate", function (iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString("he-IL");
  });
};
