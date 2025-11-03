import React from 'react';

export default function RecordingIndicator({ recordingTime, formatTime }) {
  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'rgba(255, 0, 0, 0.9)',
      color: 'white',
      padding: '12px 24px',
      borderRadius: '25px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      zIndex: 9999,
      boxShadow: '0 4px 20px rgba(255, 0, 0, 0.4)',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      animation: 'pulse 2s infinite'
    }}>
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        background: 'white',
        animation: 'blink 1s infinite'
      }} />
      
      <span style={{ fontWeight: '700', fontSize: '16px' }}>
        🎥 מקליט
      </span>
      
      <span style={{ 
        fontFamily: 'monospace', 
        fontSize: '18px',
        fontWeight: '600'
      }}>
        {formatTime(recordingTime)}
      </span>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        
        @keyframes pulse {
          0%, 100% { 
            box-shadow: 0 4px 20px rgba(255, 0, 0, 0.4);
          }
          50% { 
            box-shadow: 0 4px 30px rgba(255, 0, 0, 0.7);
          }
        }
      `}} />
    </div>
  );
}