import React, { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';

// קומפוננטה לשורת קלט בצ'אט: מאפשרת למשתמש להקליד ולשלוח הודעה
export default function ChatInput({ sendMessage }) {
  // state פנימי לשמירת הטקסט שהמשתמש מקליד
  const [input, setInput] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // פונקציה שמטפלת בשליחה של ההודעה
  function handleSend() {
    const text = input.trim();
    if (!text) return;      // אם ריק - לא שולחים
    sendMessage(text);      // קריאה לפונקציה מההורה ששולחת את ההודעה בפועל
    setInput('');           // איפוס השדה
  }
   function onEmojiClick(emojiData) {
    setInput(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  }

   return (
    <div className="chat-input" style={{ position: 'relative', display: 'flex', gap: '5px' }}>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleSend()}
        placeholder="הקלד הודעה..."
        style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
      />

      {/* כפתור אימוג'י */}
      <button
        onClick={() => setShowEmojiPicker(prev => !prev)}
        style={{ padding: '8px', borderRadius: '6px', cursor: 'pointer' }}
      >
        😊
      </button>

      {/* חלון בחירת אימוג'י */}
      {showEmojiPicker && (
        <div style={{ position: 'absolute', bottom: '50px', right: 0, zIndex: 1000 }}>
          <EmojiPicker onEmojiClick={onEmojiClick}  skinTonesDisabled={true}
                searchDisabled={false}
                previewConfig={{ showPreview: false }}
                lazyLoadEmojis={false} />
        </div>
      )}

      <button
        onClick={handleSend}
        style={{
          backgroundColor: '#4cafef',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          padding: '8px 16px',
          cursor: 'pointer'
        }}
      >
        שלח
      </button>
    </div>
  );
}
