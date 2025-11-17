//  @author chedvielbaz

import React, { useEffect } from 'react';

export default function ErrorMessage({ text, onClose, type = 'error', autoClose = true, duration = 5000 }) {
  // סגירה אוטומטית אחרי duration מילישניות
  useEffect(() => {
    if (!text || !autoClose) return;

    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [text, autoClose, duration, onClose]);

  if (!text) return null;

  // צבעים לפי סוג ההודעה
  const styles = {
    error: {
      background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
      icon: '⚠️'
    },
    warning: {
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      icon: '⚠️'
    },
    info: {
      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      icon: 'ℹ️'
    },
    success: {
      background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      icon: '✅'
    }
  };

  const currentStyle = styles[type] || styles.error;

  return (
    <>
      <div style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: currentStyle.background,
        color: 'white',
        padding: '16px 24px',
        borderRadius: '12px',
        zIndex: 10000,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(10px)',
        fontSize: '14px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        animation: 'slideDown 0.3s ease-out',
        maxWidth: '90vw',
        wordBreak: 'break-word'
      }}>
        <span style={{ fontSize: '20px' }}>{currentStyle.icon}</span>
        <span style={{ flex: 1 }}>{text}</span>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '4px 8px',
              borderRadius: '6px',
              transition: 'all 0.2s ease',
              lineHeight: 1
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
          >
            ✕
          </button>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
      `}} />
    </>
  );
}