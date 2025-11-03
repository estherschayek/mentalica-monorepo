import React, { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';

export default function ChatInput({ sendMessage, disabled = false, participants = [], myIdentity = '' }) {
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState('כולם'); // 🆕

  function handleSend() {
    const text = input.trim();
    if (!text || disabled) return;
    
    const success = sendMessage(text, selectedRecipient); // 🆕 שולח עם recipient
    if (success) {
      setInput('');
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

  // 🆕 רשימת נמענים (לא כולל אותי)
  const recipients = [
    { value: 'כולם', label: 'כולם' },
    ...participants
      .filter(p => p.identity !== myIdentity)
      .map(p => ({ value: p.identity, label: p.identity }))
  ];

  return (
    <div className="chat-input" style={{ position: 'relative' }}>
      {/* 🆕 Dropdown לבחירת נמען */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '8px',
        marginBottom: '8px',
        padding: '0 5px'
      }}>
        <label style={{ 
          fontSize: '12px', 
          color: '#ccc',
          minWidth: '40px'
        }}>
          אל:
        </label>
        <select
          value={selectedRecipient}
          onChange={(e) => setSelectedRecipient(e.target.value)}
          disabled={disabled}
          style={{
            flex: 1,
            padding: '6px 12px',
            borderRadius: '15px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            fontSize: '12px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            outline: 'none'
          }}
        >
          {recipients.map(r => (
            <option key={r.value} value={r.value} style={{ background: '#2a2a3e', color: 'white' }}>
              {r.label}
            </option>
          ))}
        </select>
        
        {/* 🆕 אינדיקטור פרטי/ציבורי */}
        {selectedRecipient !== 'כולם' && (
          <span style={{
            fontSize: '10px',
            background: 'rgba(255, 193, 7, 0.2)',
            color: '#ffc107',
            padding: '4px 8px',
            borderRadius: '10px',
            border: '1px solid rgba(255, 193, 7, 0.3)'
          }}>
            🔒 פרטי
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? "לא ניתן לשלוח הודעות" : `הודעה ל${selectedRecipient}...`}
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

        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          style={{
            backgroundColor: disabled || !input.trim() ? '#666' : 
                           selectedRecipient !== 'כולם' ? '#ff9800' : '#4facfe',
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
          {selectedRecipient !== 'כולם' ? '🔒 שלח' : 'שלח'}
        </button>
      </div>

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