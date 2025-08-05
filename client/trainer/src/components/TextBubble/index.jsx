import React from 'react';
import styles from './style.module.scss';

const TextBubble = ({ text, senderType = 'bot' }) => {
  const bubbleClass = senderType === 'user' 
    ? styles.userBubble 
    : styles.botBubble;

  return (
    <div className={`${styles.textBubble} ${bubbleClass}`}>
      <div className={styles.messageText}>
        {text}
      </div>
    </div>
  );
};

export default TextBubble; 