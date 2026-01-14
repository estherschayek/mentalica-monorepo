/**
 * Modern Chat Interface Component
 * 
 * Features:
 * - WebSocket real-time communication
 * - Avatar support
 * - Typing indicators
 * - Message history
 * - Responsive design
 */

import React, { useRef, useEffect, useState } from 'react';
import { useWebSocket } from '../../hooks/useWebSocket';
import useChatStore from '../../stores/chatStore.enhanced';
import styles from './ChatInterface.module.scss';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import ChatHeader from './ChatHeader';
import Avatar from './Avatar';

const ChatInterface = ({ chatId, userId, onBack }) => {
  const { 
    isConnected, 
    isConnecting, 
    messages, 
    typing, 
    avatarState,
    sendMessage, 
    sendTyping,
    error 
  } = useWebSocket(chatId, userId, !!chatId && !!userId);

  const messagesEndRef = useRef(null);
  const [inputValue, setInputValue] = useState('');

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing indicator
  useEffect(() => {
    if (inputValue.length > 0) {
      sendTyping(true);
    } else {
      sendTyping(false);
    }
  }, [inputValue, sendTyping]);

  const handleSend = () => {
    if (!inputValue.trim() || !isConnected) return;

    sendMessage(inputValue.trim());
    setInputValue('');
    sendTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles.chatInterface}>
      <ChatHeader 
        onBack={onBack}
        connectionStatus={isConnected ? 'connected' : isConnecting ? 'connecting' : 'disconnected'}
      />

      <div className={styles.chatBody}>
        <MessageList 
          messages={messages}
          typing={typing}
          avatarState={avatarState}
        />
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className={styles.errorBanner}>
          {error.message || 'Connection error. Please try again.'}
        </div>
      )}

      <MessageInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSend}
        onKeyPress={handleKeyPress}
        disabled={!isConnected || isConnecting}
        placeholder={isConnecting ? 'Connecting...' : 'Type your message...'}
      />

      {avatarState && (
        <Avatar 
          state={avatarState}
          className={styles.avatarContainer}
        />
      )}
    </div>
  );
};

export default ChatInterface;

