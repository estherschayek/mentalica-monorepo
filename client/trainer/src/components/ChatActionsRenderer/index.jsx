import React from 'react';
import styles from './style.module.scss';
import ChoiceAction from './ChoiceAction';
import MessageAction from './MessageAction';
import OpenQuestionAction from './OpenQuestionAction';

const ChatActionsRenderer = ({ action, onResponse }) => {
  // Check if action exists and has a type
  if (!action || !action.type) {
    return (
      <div className={styles.chatActionsRenderer}>
        <div className={styles.unknownAction}>אין פעולה זמינה</div>
      </div>
    );
  }

  const renderAction = () => {
    switch (action.type) {
      case 'message':
        return <MessageAction action={action.content} />;
    
      case 'choice':
        return <ChoiceAction action={action} onResponse={onResponse} />;
      case 'openQuestion':
        return <OpenQuestionAction action={action} />;
      case 'text':
        return <TextAction action={action} />;
      case 'fileUpload':
        return <div className={styles.fileUploadAction}>העלאת קובץ</div>;
      
      case 'image':
        return <div className={styles.imageUploadAction}>
            <img src={action.content.url} alt={action.content.caption} width={200} height={200} />
        </div>;
      
      
      case 'link':
        return <div className={styles.linkAction}>קישור</div>;
      
      case 'chatGPT':
        return <div className={styles.chatGPTAction}>ChatGPT</div>;
      
      case 'endConversation':
        return <div className={styles.endConversationAction}>
          {action.content.endMessage}
        </div>;
      
      case 'linkToExistingConversation':
        return <div className={styles.linkToExistingConversationAction}>קישור לשיחה קיימת</div>;
      
      default:
        return <div className={styles.unknownAction}>פעולה לא מוכרת</div>;
    }
  };

  return (
    <div className={styles.chatActionsRenderer}>
      {renderAction()}
    </div>
  );
};

export default ChatActionsRenderer; 