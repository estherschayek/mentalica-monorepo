import React from 'react';
import styles from './ChatInterface.module.scss';

const MessageInput = ({ value, onChange, onSend, onKeyPress, disabled, placeholder }) => {
  return (
    <div className={styles.messageInput}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={onKeyPress}
        disabled={disabled}
        placeholder={placeholder}
        rows={1}
        className={styles.input}
      />
      <button
        onClick={onSend}
        disabled={disabled || !value.trim()}
        className={styles.sendButton}
      >
        Send
      </button>
    </div>
  );
};

export default MessageInput;

