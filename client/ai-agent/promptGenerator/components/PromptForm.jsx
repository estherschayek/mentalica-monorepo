import axios from 'axios';
import './PromptForm.css';
import React, { useState, useEffect } from 'react';

const PromptForm = ({ history, summary, currentInput, userId, onSend, onClose }) => {

  // --- פונקציית עזר: חישוב הנתונים מתוך ההיסטוריה והתקציר ---
  const getInitialData = () => {
    
      const safeHistory = history || [];
      const lastAiMsg = [...safeHistory].reverse().find(m => m.ai !== null);
      const lastUserMsg = [...safeHistory].reverse().find(m => m.user !== null);

      return {
          gender: summary?.gender || '',
          age: summary?.age || 0,
          birthYear: 0,
          
          distressField: summary?.mainTopic || '',
          
          // לוקח פירוט מהתקציר אם קיים
          distressDescription: summary?.currentIssue?.primaryProblem || summary?.collectedInfo || '',
          
          previousConversationContext: summary?.advice || '',
          
          // השאלה הפתוחה של הבוט (אם יש)
          openQuestion: lastAiMsg ? lastAiMsg.ai : '',
          
          // תשובת המשתמש: או מה שכתוב כרגע בשורת הקלט, או ההודעה האחרונה שלו
          userAnswer: currentInput ? currentInput : (lastUserMsg ? lastUserMsg.user : '')
      };
  };

  // --- 1. State ---
  // מאתחלים את ה-State באמצעות הפונקציה למעלה
  const [formData, setFormData] = useState(getInitialData());
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  // --- 2. Effects ---
  // אם ההיסטוריה או התקציר מתעדכנים תוך כדי שהחלון פתוח - נעדכן את הטופס
  useEffect(() => {
      setFormData(prev => ({
          ...prev,
          ...getInitialData() // דורס שדות עם מידע עדכני (אפשר לשנות לוגיקה אם רוצים לשמור על מה שהמשתמש הקליד)
      }));
  }, [history, summary, currentInput]);

  // --- 3. Helpers ---
  const calculateBirthYear = (age) => {
    const currentYear = new Date().getFullYear();
    return age ? currentYear - age : '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'age') {
      const birthYear = calculateBirthYear(value);
      setFormData(prev => ({ ...prev, birthYearCalculated: birthYear }));
    }
  };

  // פונקציה פנימית לביצוע הקריאה לשרת
  const fetchPromptFromApi = async () => {
    try {
      setLoading(true);
      const payload = {
          ...formData,
          // אפשר להוסיף כאן גם את userId אם השרת צריך
          userId: userId, 
          flowRouteName: "נתב שיחה בנושא בריאות הנפש", 
          emotionPattern: formData.distressField || "כללי" 
      };

      const response = await axios.post('http://localhost:3008/api/prompts/generate-full', payload);
      
      if (response.data.success) {
          return response.data.prompt;
      } else {
          throw new Error('Server returned unsuccessful response');
      }
    } catch (error) {
      console.error(error);
      alert('שגיאה ביצירת הפרומפט מול השרת');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // --- 4. Handlers ---

  const handleSaveAndSend = async () => {
      const promptText = await fetchPromptFromApi();
      if (promptText) {
          if (onClose) onClose();
          if (onSend) onSend(promptText); 
      }
  };

  const handleGenerateOnly = async () => {
    const promptText = await fetchPromptFromApi();
    if (promptText) {
        setGeneratedPrompt(promptText);
    }
  };

  return (
    <div className="popup">
      <form onSubmit={(e) => e.preventDefault()} className="form">

        {/* השדות המוסתרים - אפשר להחזיר אם תרצה */}
        {/* <label>
          <span className="hint">Gender (Male/Female)</span>
          <input type="text" name="gender" value={formData.gender} onChange={handleChange} placeholder="Enter gender" />
        </label>
        <label>
          <span className="hint">Age</span>
          <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Enter your age" />
        </label> */}

        <label>
          <span className="hint">Area of distress (Try writing "אשמה")</span>
          <input type="text" name="distressField" value={formData.distressField} onChange={handleChange} placeholder="Enter distress field" />
        </label>

        <label>
          <span className="hint">Details</span>
          <textarea name="distressDescription" value={formData.distressDescription} onChange={handleChange} placeholder="Describe the distress" />
        </label>

        <label>
          <span className="hint">Previous Chat</span>
          <textarea name="previousConversationContext" value={formData.previousConversationContext} onChange={handleChange} placeholder="Enter previous conversation context" />
        </label>

        <label>
          <span className="hint">Your Question</span>
          <textarea name="openQuestion" value={formData.openQuestion} onChange={handleChange} placeholder="Enter your open question" />
        </label>

        <label>
          <span className="hint">Your Answer</span>
          <textarea name="userAnswer" value={formData.userAnswer} onChange={handleChange} placeholder="Enter user answer" />
        </label>

      <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
        <button 
            type="button" 
            onClick={handleSaveAndSend} 
            style={{ backgroundColor: '#4CAF50', opacity: loading ? 0.7 : 1 }}
            disabled={loading}
        >
            {loading ? 'מייצר...' : 'שמור ושלח הודעה'}
        </button>

        <button 
            type="button" 
            onClick={handleGenerateOnly} 
            style={{ backgroundColor: '#2196F3', opacity: loading ? 0.7 : 1 }}
            disabled={loading}
        >
            {loading ? 'מייצר...' : 'הצג פרומפט (ללא שליחה)'}
        </button>
      </div>
      </form>

      {generatedPrompt && (
        <div className="generated-popup show">
          <h3>Generated Prompt:</h3>
          <pre>{generatedPrompt}</pre>
          <button onClick={() => setGeneratedPrompt('')}>Close</button>
        </div>
      )}
    </div>
  );
};

export default PromptForm;