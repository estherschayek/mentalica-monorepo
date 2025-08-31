import React, { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';

// קומפוננטה לשורת קלט בצ'אט: מאפשרת למשתמש להקליד ולשלוח הודעה
export default function ChatInput({ sendMessage, disabled = false }) {
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // פונקציה שמטפלת בשליחה של ההודעה
  function handleSend() {
    const text = input.trim();
    if (!text || disabled) return;
    
    const success = sendMessage(text);
    if (success) {
      setInput(''); // איפוס השדה רק אם השליחה הצליחה
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function onEmojiClick(emojiData) {
    setInput(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  }

  return (
    <div className="chat-input" style={{ position: 'relative' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? "לא ניתן לשלוח הודעות" : "הקלד הודעה..."}
          disabled={disabled}
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: '25px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            backdropFilter: 'blur(10px)',
            outline: 'none',
            fontSize: '14px'
          }}
        />

        {/* כפתור אימוג'י */}
        <button
          onClick={() => setShowEmojiPicker(prev => !prev)}
          disabled={disabled}
          style={{
            padding: '12px 16px',
            borderRadius: '25px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.15)',
            color: 'white',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontSize: '16px',
            opacity: disabled ? 0.5 : 1
          }}
        >
          😊
        </button>

        {/* כפתור שליחה */}
        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          style={{
            backgroundColor: disabled || !input.trim() ? '#666' : '#4facfe',
            color: 'white',
            border: 'none',
            borderRadius: '25px',
            padding: '12px 20px',
            cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            transition: 'all 0.3s ease'
          }}
        >
          שלח
        </button>
      </div>

      {/* חלון בחירת אימוג'י */}
      {showEmojiPicker && (
        <div style={{
          position: 'absolute',
          bottom: '60px',
          right: '0',
          zIndex: 1000,
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <EmojiPicker
            onEmojiClick={onEmojiClick}
            skinTonesDisabled={true}
            searchDisabled={false}
            previewConfig={{ showPreview: false }}
            lazyLoadEmojis={false}
          />
        </div>
      )}
    </div>
  );
}