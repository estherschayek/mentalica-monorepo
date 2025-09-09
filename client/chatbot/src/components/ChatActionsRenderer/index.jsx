import React, { useEffect, useState } from 'react';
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
  const [isAnimating, setIsAnimating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Trigger animation when action changes
  useEffect(() => {
    if (action && action.type) {
      // Show typing indicator
      setIsTyping(true);
      
      // Add delay before showing the response to simulate "thinking" time
      const delayTimer = setTimeout(() => {
        setIsTyping(false);
        setIsAnimating(true);
        const animationTimer = setTimeout(() => {
          setIsAnimating(false);
        }, 200); // Animation duration
        
        return () => clearTimeout(animationTimer);
      }, 300); // Delay before showing response (simulates "typing" time)
      
      return () => clearTimeout(delayTimer);
    }
  }, [action?.id]); // Trigger on action ID change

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
    <div className={`${styles.chatActionsRenderer} ${isAnimating ? styles.animate : ''}`}>
      {isTyping && (
        <div className={styles.typingContainer}>
          <div className={styles.typingBubble}>
            <div className={styles.typingDots}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
      {!isTyping && renderAction()}
    </div>
  );
};

export default ChatActionsRenderer; 