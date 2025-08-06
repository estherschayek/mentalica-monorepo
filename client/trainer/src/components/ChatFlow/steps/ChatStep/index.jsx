import React from 'react';
import styles from './style.module.scss';
import ChatMessagesContainer from '../../../ChatMessagesContainer';
import AssistantBubble from '../../../AssistantBubble';

const ChatStep = ({ onBack }) => {
  return (
    <div className={styles.chatStepContainer}>
      {/* Chat header - same as previous CHAT_ACTIVE state */}
      <div className={styles.chatHeader}>
        <AssistantBubble includesBubble={false} />
        <div className={styles.nameAndSubtitle}>
          <div className={styles.name}>
            טלי
          </div>
          <div className={styles.subtitle}>
            שיחות אישיות נתמכות AI
          </div>
        </div>
      </div>
      
      {/* Main chat interface */}
      <ChatMessagesContainer />
    </div>
  );
};

export default ChatStep;