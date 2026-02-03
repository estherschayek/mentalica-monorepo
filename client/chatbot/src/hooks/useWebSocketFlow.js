import { useEffect, useRef, useState, useCallback } from 'react';
import websocketService from '../services/websocketService';

/**
 * React Hook for WebSocket Flow Management
 * 
 * Provides real-time features for FlowChatPage:
 * - Real-time flow action updates
 * - Typing indicators
 * - Flow state synchronization
 * - Message delivery
 * - Flow progress updates
 */
export const useWebSocketFlow = (chatId, userId, uuid, enabled = true) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState(null);
  const [flowUpdate, setFlowUpdate] = useState(null); // For real-time flow state updates
  const [aiStream, setAiStream] = useState(null);

  // Get WebSocket URL from environment
  const getWebSocketUrl = useCallback(() => {
    const raw = (import.meta.env.VITE_CHATBOT_API_URL || "/api/chatbot").trim();
    let apiUrl = raw;

    // If relative, prefix with current origin
    if (apiUrl.startsWith("/")) {
      apiUrl = `${window.location.origin}${apiUrl}`;
    }

    // If missing protocol, infer it
    if (!/^https?:\/\//i.test(apiUrl)) {
      const isLocalhost = /^localhost(:\d+)?/i.test(apiUrl);
      apiUrl = `${isLocalhost ? "http" : "https"}://${apiUrl}`;
    }

    // Convert HTTP/HTTPS to WS/WSS
    let baseUrl = apiUrl.replace(/^http/i, "ws");
    baseUrl = baseUrl.replace(/\/$/, "");

    // Add /api/chatbot/ws path
    if (baseUrl.includes("/api/chatbot")) {
      return baseUrl + "/ws";
    }
    return baseUrl + "/api/chatbot/ws";
  }, []);

  // Connect to WebSocket
  useEffect(() => {
    if (!enabled || !chatId || !userId || !uuid) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    const wsUrl = getWebSocketUrl();
    websocketService.connect(wsUrl, { chatId, userId, uuid });

    // Set up event listeners
    const unsubscribeConnected = websocketService.on('connected', () => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
      console.log('✅ Flow WebSocket connected', { chatId, userId });
    });

    const unsubscribeDisconnected = websocketService.on('disconnected', () => {
      setIsConnected(false);
      setIsConnecting(false);
    });

    const unsubscribeTyping = websocketService.on('typing', (payload) => {
      setTyping(payload.isTyping || false);
    });

    const unsubscribeFlowUpdate = websocketService.on('flow_update', (payload) => {
      setFlowUpdate(payload);
      console.log('📊 Flow update received:', payload);
    });

    const unsubscribeFlowAction = websocketService.on('flow_action', (payload) => {
      // Real-time flow action updates from server
      console.log('🎯 Flow action received via WebSocket:', payload);
      // Set flow update which will trigger the effect in FlowChatPage
      setFlowUpdate({
        action: payload.action,
        ended: payload.ended,
        success: payload.success,
        aiMessage: payload.aiMessage,
        timestamp: payload.timestamp,
      });
    });

    const unsubscribeAiStream = websocketService.on('ai_stream', (payload) => {
      setAiStream(payload);
    });

    const unsubscribeMessage = websocketService.on('message', (payload) => {
      // Real-time messages
      console.log('💬 Message received:', payload);
    });

    const unsubscribeError = websocketService.on('error', (errorData) => {
      setError(errorData);
      setIsConnecting(false);
    });

    // Cleanup on unmount
    return () => {
      unsubscribeConnected();
      unsubscribeDisconnected();
      unsubscribeTyping();
      unsubscribeFlowUpdate();
      unsubscribeFlowAction();
      unsubscribeAiStream();
      unsubscribeMessage();
      unsubscribeError();
    };
  }, [enabled, chatId, userId, uuid, getWebSocketUrl]);

  // Send flow action via WebSocket
  const sendFlowAction = useCallback((actionType, payload = {}) => {
    if (!isConnected) {
      console.warn("Cannot send flow action: WebSocket not connected");
      return false;
    }

    try {
      websocketService.send('flow_action', {
        actionType,
        chatId,
        timestamp: new Date().toISOString(),
        ...payload,
      });
      return true;
    } catch (error) {
      console.error("Error sending flow action:", error);
      return false;
    }
  }, [isConnected, chatId]);

  // Send typing indicator
  const sendTyping = useCallback((isTyping) => {
    websocketService.sendTyping(isTyping);
  }, []);

  // Send flow answer (choice, text, etc.)
  const sendFlowAnswer = useCallback((answerType, answerData) => {
    return sendFlowAction('answer', {
      answerType,
      ...answerData,
    });
  }, [sendFlowAction]);

  // Request next action
  const requestNextAction = useCallback(() => {
    return sendFlowAction('next', {});
  }, [sendFlowAction]);

  const sendAiStream = useCallback((text) => {
    if (!isConnected) {
      console.warn("Cannot stream AI: WebSocket not connected");
      return false;
    }
    return websocketService.send('ai_stream', { chatId, text });
  }, [isConnected, chatId]);

  // Clear flow update
  const clearFlowUpdate = useCallback(() => {
    setFlowUpdate(null);
  }, []);

  const clearAiStream = useCallback(() => {
    setAiStream(null);
  }, []);

  return {
    isConnected,
    isConnecting,
    typing,
    flowUpdate,
    error,
    aiStream,
    sendFlowAction,
    sendFlowAnswer,
    requestNextAction,
    sendTyping,
    clearFlowUpdate,
    sendAiStream,
    clearAiStream,
  };
};

