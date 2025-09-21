import React from 'react';

const SuccessMessage = ({ message, onClose, type = 'success' }) => {
  return (
    <div className={`success-message success-message--${type}`}>
      <div className="success-message__content">
        <span className="success-message__icon">
          {type === 'success' && '✅'}
          {type === 'info' && 'ℹ️'}
          {type === 'warning' && '⚠️'}
        </span>
        <span className="success-message__text">{message}</span>
      </div>
      {onClose && (
        <button 
          onClick={onClose}
          className="success-message__close"
          aria-label="סגור הודעה"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SuccessMessage;