import { useEffect, useRef, useState, useCallback } from 'react';
import websocketService from '../services/websocketService';

/**
 * React Hook for WebSocket Management
 * 
 * Provides:
 * - Automatic connection management
 * - Message handling
 * - Typing indicators
 * - Avatar state management
 * - Connection state
 */
export const useWebSocket = (chatId, userId, enabled = true) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [avatarState, setAvatarState] = useState(null);
  const [error, setError] = useState(null);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // Get WebSocket URL from environment
  const getWebSocketUrl = useCallback(() => {
    const apiUrl = import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004';
    // Convert HTTP/HTTPS to WS/WSS
    let baseUrl = apiUrl.replace(/^http/, 'ws');
    // Remove trailing slash if present
    baseUrl = baseUrl.replace(/\/$/, '');
    // Add /api/chatbot/ws path
    // If baseUrl already contains /api/chatbot, just add /ws, otherwise add /api/chatbot/ws
    if (baseUrl.includes('/api/chatbot')) {
      return baseUrl + '/ws';
    }
    return baseUrl + '/api/chatbot/ws';
  }, []);

  // Connect to WebSocket
  useEffect(() => {
    if (!enabled || !chatId || !userId) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    const wsUrl = getWebSocketUrl();
    websocketService.connect(wsUrl, chatId, userId);

    // Set up event listeners
    const unsubscribeConnected = websocketService.on('connected', () => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
    });

    const unsubscribeDisconnected = websocketService.on('disconnected', () => {
      setIsConnected(false);
      setIsConnecting(false);
    });

    const unsubscribeMessage = websocketService.on('message', (payload) => {
      setMessages(prev => [...prev, {
        id: payload.id || Date.now().toString(),
        text: payload.message || payload.text,
        sender: payload.sender || 'assistant',
        timestamp: payload.timestamp || new Date().toISOString(),
        metadata: payload.metadata || {},
      }]);
    });

    const unsubscribeTyping = websocketService.on('typing', (payload) => {
      setTyping(payload.isTyping || false);
    });

    const unsubscribeAvatarState = websocketService.on('avatar_state', (payload) => {
      setAvatarState(payload);
    });

    const unsubscribeError = websocketService.on('error', (errorData) => {
      setError(errorData);
      setIsConnecting(false);
    });

    // Cleanup on unmount
    return () => {
      unsubscribeConnected();
      unsubscribeDisconnected();
      unsubscribeMessage();
      unsubscribeTyping();
      unsubscribeAvatarState();
      unsubscribeError();
      websocketService.disconnect();
    };
  }, [enabled, chatId, userId, getWebSocketUrl]);

  // Send message
  const sendMessage = useCallback((message, metadata = {}) => {
    if (!isConnected) {
      console.error("Cannot send message: WebSocket not connected");
      return false;
    }

    // Optimistically add user message
    const userMessage = {
      id: `temp-${Date.now()}`,
      text: message,
      sender: 'user',
      timestamp: new Date().toISOString(),
      status: 'sending',
      metadata,
    };

    setMessages(prev => [...prev, userMessage]);

    // Send via WebSocket
    const success = websocketService.sendMessage(message, metadata);

    if (success) {
      // Update message status to sent
      setMessages(prev => prev.map(msg =>
        msg.id === userMessage.id
          ? { ...msg, status: 'sent' }
          : msg
      ));
    } else {
      // Update message status to failed
      setMessages(prev => prev.map(msg =>
        msg.id === userMessage.id
          ? { ...msg, status: 'failed' }
          : msg
      ));
    }

    return success;
  }, [isConnected]);

  // Send typing indicator
  const sendTyping = useCallback((isTyping) => {
    websocketService.sendTyping(isTyping);
  }, []);

  // Clear messages
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    isConnected,
    isConnecting,
    messages,
    typing,
    avatarState,
    error,
    sendMessage,
    sendTyping,
    clearMessages,
  };
};

