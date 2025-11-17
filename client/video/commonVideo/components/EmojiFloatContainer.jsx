//  @author chedvielbaz

import React from 'react';

export default function EmojiFloatContainer({ flyingEmojis }) {
  return (
    <div className="emoji-float-container">
      {flyingEmojis.map(e => (
        <span
          key={e.id}                 // מפתח ייחודי לכל אמוג'י
          className="emoji-float"     
          style={{ left: `${e.left}%` }} 
        >
          {e.emoji}
        </span>
      ))}
    </div>
  );
}