import React from 'react';
import styles from './style.module.scss';
import ChatMessagesContainer from '../../../ChatMessagesContainer';
import AssistantBubble from '../../../AssistantBubble';
import useChatStore from '../../../../stores/chatStore';

const ChatStep = ({ flow, onBack }) => {
  const { getUserData } = useChatStore();
  const userData = getUserData();
  console.log('User Data in ChatStep:', userData);
  console.log('Flow in ChatStep:', flow);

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
        <button onClick={onBack}>חזור</button>
      </div>

      {/* Main chat interface */}
      <ChatMessagesContainer flow={flow} />
    </div>
  );
};

export default ChatStep;