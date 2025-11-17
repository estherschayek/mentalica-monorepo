//  @author chedvielbaz

import React from 'react';

export default function RecordingIndicator({ recordingTime, formatTime }) {
  return (
    <div className="recording-indicator">
      <div className="recording-indicator-dot" />
      
      <span className="recording-indicator-label">
        🎥 מקליט
      </span>
      
      <span className="recording-indicator-time">
        {formatTime(recordingTime)}
      </span>
    </div>
  );
}