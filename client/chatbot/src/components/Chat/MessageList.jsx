import React from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import styles from './ChatInterface.module.scss';

const MessageList = ({ messages, typing, avatarState }) => {
  return (
    <div className={styles.messageList}>
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          avatarState={message.sender === 'assistant' ? avatarState : null}
        />
      ))}
      {typing && <TypingIndicator avatarState={avatarState} />}
    </div>
  );
};

export default MessageList;

