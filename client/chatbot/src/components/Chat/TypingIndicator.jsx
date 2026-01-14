import React from 'react';
import styles from './ChatInterface.module.scss';

const TypingIndicator = ({ avatarState }) => {
  return (
    <div className={styles.typingIndicator}>
      {avatarState && (
        <div className={styles.avatar}>
          {/* Avatar can be shown here while typing */}
        </div>
      )}
      <div className={styles.typingDots}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
};

export default TypingIndicator;

