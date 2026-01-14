import React from 'react';
import styles from './ChatInterface.module.scss';

const ChatHeader = ({ onBack, connectionStatus }) => {
  const statusColors = {
    connected: '#4CAF50',
    connecting: '#FF9800',
    disconnected: '#F44336',
  };

  return (
    <div className={styles.chatHeader}>
      <button onClick={onBack} className={styles.backButton}>
        ← Back
      </button>
      <div className={styles.headerInfo}>
        <h3>Chat Assistant</h3>
        <div className={styles.statusIndicator}>
          <span
            className={styles.statusDot}
            style={{ backgroundColor: statusColors[connectionStatus] }}
          />
          <span className={styles.statusText}>{connectionStatus}</span>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;

