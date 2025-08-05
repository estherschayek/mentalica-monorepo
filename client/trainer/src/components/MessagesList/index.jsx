//This component is used to display the history of messages in the chat
import React from 'react';
import styles from './style.module.scss';
import TextBubble from '../TextBubble';

const MessagesList = ({ messages = [] }) => {
  return (
    <div className={styles.messageList}>
      {messages.map((message) => (
        <TextBubble
          key={message.id}
          text={message.message}
          senderType={message.sender}
        />
      ))}
    </div>
  );
};

export default MessagesList;