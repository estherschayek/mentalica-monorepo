
import React from "react";
import styles from "./style.module.scss";
import ChatMessagesContainer from "../ChatStep/index";
import useChatStore from "../../../../stores/chatStore";
import AssistantBubble from "../../../AssistantBubble";
const ChatStep = ({ onBack }) => {
  const { getUserData } = useChatStore();
  const userData = getUserData();

  return (
    <div className={styles.chatStepContainer}>
      <div className={styles.chatHeader}>
        <AssistantBubble includesBubble={false} />
        <div className={styles.nameAndSubtitle}>
          <div className={styles.name}>טלי</div>
          <div className={styles.subtitle}>שיחות אישיות נתמכות AI</div>
        </div>
        <button onClick={onBack}>חזור</button>
      </div>

      <ChatMessagesContainer chatId={userData.chatId} userId={userData.userId} />
    </div>
  );
};

export default ChatStep;
