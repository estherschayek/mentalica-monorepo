import React from 'react';
import '../styles.css';

export default function TimeDisplay({ 
  allocated = 0, 
  used = 0, 
  speaking = false,
  formatTime 
}) {
  const remaining = Math.max(0, allocated - used);
  const percentage = allocated > 0 ? (used / allocated) * 100 : 0;
  
  // קביעת צבע לפי אחוז שימוש
  const getColorClass = () => {
    if (percentage >= 90) return 'red';
    if (percentage >= 70) return 'orange';
    return 'green';
  };

  const colorClass = getColorClass();

  return (
    <div className="time-display">
      {/* זמן נותר */}
      <div className="time-display-row">
        <span className="time-display-label">נותר:</span>
        <span className={`time-display-value ${colorClass}`}>
          {formatTime(remaining)}
        </span>
      </div>

      {/* פס התקדמות */}
      <div className="time-progress-bar">
        <div 
          className={`time-progress-fill ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* אינדיקטור דיבור */}
      {speaking && (
        <div className="time-speaking-indicator">
          <span className="time-speaking-dot" />
          מדבר/ת
        </div>
      )}
    </div>
  );
}