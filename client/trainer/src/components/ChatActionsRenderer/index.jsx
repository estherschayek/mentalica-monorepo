import React from 'react';
import styles from './style.module.scss';
import ChoiceAction from './ChoiceAction';
import MessageAction from './MessageAction';
import OpenQuestionAction from './OpenQuestionAction';
import AskAIAction from './AskAIAction';
import ImageAction from './ImageAction';
import FileAction from './FileAction';
import LinkAction from './LinkAction';
import EndConversationAction from './EndConversationAction';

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
        return <FileAction 
          fileName={action.content.fileName} 
          fileUrl={action.content.fileUrl} 
          fileSize={action.content.fileSize} 
        />;
      
      case 'image':
        return <ImageAction image={action.content.url} caption={action.content.caption} />;
      
      
      case 'link':
        return <LinkAction url={action.content.url} text={action.content.text} caption={action.content.caption} />;
      
      case 'chatGPT':
        return <AskAIAction response={action.content.response} />;
      
      case 'endConversation':
        return <EndConversationAction endMessage={action.content.endMessage} />;
      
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