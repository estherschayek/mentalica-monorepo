import React from 'react';

// קומפוננטת EmojiFloatContainer – מציגה אמוג'ים שעולים למעלה באנימציה
// מקבלת prop בשם flyingEmojis, שהוא מערך של אובייקטים עם id, emoji ו-left
export default function EmojiFloatContainer({ flyingEmojis }) {
  return (
    <div className="emoji-float-container">
      {/* ממפה את כל האמוג'ים במערך ויוצרת span לכל אחד */}
      {flyingEmojis.map(e => (
        <span
          key={e.id}                 // מפתח ייחודי לכל אמוג'י
          className="emoji-float"     // קלאס שמתחבר לאנימציה ב-CSS
          style={{ left: `${e.left}%` }} // מיקום אופקי של האמוג'י
        >
          {e.emoji}
        </span>
      ))}
    </div>
  );
}
