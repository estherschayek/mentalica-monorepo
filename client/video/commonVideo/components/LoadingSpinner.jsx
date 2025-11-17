//  @author chedvielbaz

import React from 'react';

export default function LoadingSpinner({ text = 'טוען...', size = 'large' }) {
  return (
    <div className="loading-spinner-overlay">
      <div className={`loading-spinner ${size}`} />
      
      <p className={`loading-spinner-text ${size}`}>
        {text}
      </p>
      
      <div className="loading-spinner-dots">
        <div className="loading-spinner-dot" />
        <div className="loading-spinner-dot" />
        <div className="loading-spinner-dot" />
      </div>
    </div>
  );
}