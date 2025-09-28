import React from 'react';

const ErrorMessage = ({ message, onRetry, showRetry = true }) => {
  if (!message) return null;

  return (
    <div style={{
      backgroundColor: '#f8d7da',
      color: '#721c24',
      padding: '12px',
      borderRadius: '4px',
      border: '1px solid #f5c6cb',
      margin: '1rem 0',
      textAlign: 'center'
    }}>
      <p style={{ margin: '0 0 10px 0' }}>{message}</p>
      {showRetry && onRetry && (
        <button 
          onClick={onRetry}
          style={{
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          נסה שוב
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;