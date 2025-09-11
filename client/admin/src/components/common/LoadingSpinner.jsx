import React from 'react';

const LoadingSpinner = ({ message = 'טוען...' }) => {
  return (
    <div className="loading-spinner-container"> 
      <div className="loading-spinner"></div>
      <p className="loading-message">{message}</p>
    </div>
  );
};

export default LoadingSpinner;