import React from 'react';

export default function ErrorMessage({ text, onClose }) {
  if (!text) return null;

  return (
    <>
      <div style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
        color: 'white',
        padding: '16px 24px',
        borderRadius: '12px',
        zIndex: 10000,
        boxShadow: '0 10px 30px rgba(255, 65, 108, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(10px)',
        fontSize: '14px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        animation: 'slideDown 0.3s ease-out'
      }}>
        <span>⚠️ {text}</span>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              fontSize: '16px',
              padding: '0'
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