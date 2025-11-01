import React from 'react';

export default function LoadingSpinner({ text = 'טוען...', size = 'large' }) {
  const sizeStyles = {
    small: { width: '30px', height: '30px', borderWidth: '3px' },
    medium: { width: '50px', height: '50px', borderWidth: '5px' },
    large: { width: '80px', height: '80px', borderWidth: '8px' }
  };

  const currentSize = sizeStyles[size] || sizeStyles.large;

  return (
    <>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        animation: 'fadeIn 0.3s ease-in'
      }}>
        <div 
          className="spinner"
          style={{
            width: currentSize.width,
            height: currentSize.height,
            border: `${currentSize.borderWidth} solid rgba(79, 172, 254, 0.2)`,
            borderTop: `${currentSize.borderWidth} solid #4facfe`,
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '20px'
          }}
        />
        <p style={{
          color: 'white',
          fontSize: size === 'small' ? '14px' : size === 'medium' ? '16px' : '18px',
          fontWeight: '600',
          animation: 'pulse 1.5s ease-in-out infinite'
        }}>
          {text}
        </p>
        
        {/* נקודות אנימציה */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginTop: '10px'
        }}>
          {[0, 0.2, 0.4].map((delay, i) => (
            <div
              key={i}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#4facfe',
                animation: `bounce 1.4s ease-in-out ${delay}s infinite`
              }}
            />
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}} />
    </>
  );
}