import React, { useState } from 'react';

// קומפוננטה לשורת קלט בצ'אט: מאפשרת למשתמש להקליד ולשלוח הודעה
export default function ChatInput({ sendMessage }) {
  // state פנימי לשמירת הטקסט שהמשתמש מקליד
  const [input, setInput] = useState('');

  // פונקציה שמטפלת בשליחה של ההודעה
  function handleSend() {
    const text = input.trim();
    if (!text) return;      // אם ריק - לא שולחים
    sendMessage(text);      // קריאה לפונקציה מההורה ששולחת את ההודעה בפועל
    setInput('');           // איפוס השדה
  }

  return (
    <div className="chat-input">
      {/* שדה הקלט של המשתמש */}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleSend()}
        placeholder="הקלד הודעה"
      />
      {/* כפתור לשליחה */}
      <button onClick={handleSend}>שלח</button>
    </div>
  );
}
