import React, { useRef, useState } from "react";

const Composer=({ disabled, onSend, onTyping })=> {
    const [text, setText] = useState("");
    const typingTimeoutRef = useRef(null);
  
    const handleChange = (e) => {
      const newText = e.target.value;
      setText(newText);
  
      // Send typing indicator
      if (onTyping) {
        onTyping(true);
        
        // Clear existing timeout
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        
        // Stop typing indicator after 2 seconds of inactivity
        typingTimeoutRef.current = setTimeout(() => {
          if (onTyping) onTyping(false);
        }, 2000);
      }
    };
  
    const handleSend = (value) => {
      setText("");
      if (onTyping) {
        onTyping(false);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
      }
      onSend(value);
    };
  
    return (
      <div className="cb-composer">
        <input
          className="cb-input"
          value={text}
          disabled={disabled}
          placeholder="כתבי כאן…"
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const v = text.trim();
              if (v) {
                handleSend(v);
              }
            }
          }}
          style={{
            color: "var(--text)",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
          }}
        />
        <button
          className="cb-btn cb-btn--primary"
          disabled={disabled || !text.trim()}
          onClick={() => {
            const v = text.trim();
            if (v) {
              handleSend(v);
            }
          }}
          style={{
            color: "white",
          }}
        >
          שלח
        </button>
      </div>
    );
  }

  export default Composer;
  