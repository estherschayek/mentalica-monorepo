import React from 'react';
import styles from './style.module.scss';

const TextBubble = ({ text, senderType = 'bot', children }) => {
  const bubbleClass = senderType === 'user' 
    ? styles.userBubble 
    : styles.botBubble;

  return (
    <div className={`${styles.textBubble} ${bubbleClass}`}>
      <div className={styles.messageText}>
        {children || text}
      </div>
    </div>
  );
};

export default TextBubble; 