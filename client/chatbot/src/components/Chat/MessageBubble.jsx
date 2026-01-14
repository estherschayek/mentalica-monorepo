import React from 'react';
import styles from './ChatInterface.module.scss';

const MessageBubble = ({ message, avatarState }) => {
  const isUser = message.sender === 'user';
  const statusIcon = {
    sending: '⏳',
    sent: '✓',
    failed: '✗',
  };

  return (
    <div className={`${styles.messageBubble} ${isUser ? styles.userMessage : styles.assistantMessage}`}>
      {!isUser && avatarState && (
        <div className={styles.avatar}>
          {/* Avatar will be rendered here */}
        </div>
      )}
      <div className={styles.messageContent}>
        <div className={styles.messageText}>{message.text}</div>
        <div className={styles.messageMeta}>
          <span className={styles.timestamp}>
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
          {isUser && message.status && (
            <span className={styles.status}>{statusIcon[message.status]}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;

