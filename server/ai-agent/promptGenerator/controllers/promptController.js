const PromptInput = require('../models/promptInputs.js');

// שמירת נתוני טופס
const savePromptInput = async (req, res) =>  {
  try {
    const data = req.body;
    const saved = await PromptInput.create(data);
    res.json({ success: true, data: saved });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// הפקת פרומפט לפי ID
const generatePromptById = async (req, res) => {
  try {
    const item = await PromptInput.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Prompt not found' });

    const prompt = `
אתה פסיכולוג קליני מומחה עם ניסיון מעשי ומחקרי בתחום.

תחום המצוקה של המשתמש: ${item.distressField} - ${item.distressDescription}

המגדר של המשתמש הוא: ${item.gender}
גיל: ${item.age}

בשיחות קודמות עם המשתמש נמצא כי: ${item.previousConversationContext}

לשאלה: ${item.openQuestion}

תשובת המשתמש: ${item.userAnswer}

מה היית אומר למשתמש הזה, באמירה (של סוכן יועץ)
או בשאלה (של סוכן מתחקר), על מנת לאפשר למשתמש להגיע לתובנות נוספות לגבי מצבו, לתמוך בו או לשכנע אותו לבצע פעולות לשיפור המצב בשיטות טיפוליות שאתה מכיר?
`;

    res.json({ prompt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
module.exports = { savePromptInput, generatePromptById };

