//This component is used to display the history of messages in the chat
import React, { useEffect, useRef } from 'react';
import styles from './style.module.scss';
import TextBubble from '../TextBubble';

const MessagesList = ({ messages = [] }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className={styles.messageList}>
      {messages.map((message) => {
        // Special handling for image messages
        if (typeof message.message === 'object' && message.message.type === 'image') {
          return (
            <TextBubble key={message.id} senderType={message.sender}>
              <div className={styles.imageMessage}>
                <img 
                  src={message.message.url} 
                  alt={message.message.caption || "תמונה"} 
                  className={styles.historyImage}
                />
                {message.message.caption && (
                  <div className={styles.historyImageCaption}>
                    {message.message.caption}
                  </div>
                )}
              </div>
            </TextBubble>
          );
        }
        
        // Regular text messages
        return (
          <TextBubble
            key={message.id}
            text={message.message}
            senderType={message.sender}
            className={styles.messageItem}
          />
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessagesList;