//  @author chedvielbaz
import React, { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';

export default function ChatInput({ sendMessage, disabled = false, participants = [], myIdentity = '' }) {
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState('כולם');

  function handleSend() {
    const text = input.trim();
    if (!text || disabled) return;
    
    const success = sendMessage(text, selectedRecipient);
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

  const recipients = [
    { value: 'כולם', label: 'כולם' },
    ...participants
      .filter(p => p.identity !== myIdentity)
      .map(p => ({ value: p.identity, label: p.identity }))
  ];

  const isPrivate = selectedRecipient !== 'כולם';

  return (
    <div className="chat-input">
      <div className="chat-input-recipient-row">
        <label className="chat-input-label">אל:</label>
        <select
          value={selectedRecipient}
          onChange={(e) => setSelectedRecipient(e.target.value)}
          disabled={disabled}
          className="chat-input-select"
        >
          {recipients.map(r => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        
        {isPrivate && (
          <span className="chat-input-private-badge">🔒 פרטי</span>
        )}
      </div>

      <div className="chat-input-controls">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? "לא ניתן לשלוח הודעות" : `הודעה ל${selectedRecipient}...`}
          disabled={disabled}
          className="chat-input-field"
        />

        <button
          onClick={() => setShowEmojiPicker(prev => !prev)}
          disabled={disabled}
          className="chat-input-emoji-btn"
        >
          😊
        </button>

        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className={`chat-input-send-btn ${
            disabled || !input.trim() ? 'disabled' : 
            isPrivate ? 'private' : 'public'
          }`}
        >
          {isPrivate ? '🔒 שלח' : 'שלח'}
        </button>
      </div>

      {showEmojiPicker && (
        <div className="chat-input-emoji-picker">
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