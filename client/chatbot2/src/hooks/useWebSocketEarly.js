import { useEffect, useState, useCallback } from 'react';
import websocketService from '../services/websocketService';

/**
 * React Hook for Early WebSocket Connection (During Onboarding)
 * 
 * Connects with just UUID (before chatId exists)
 * Useful for:
 * - Sending onboarding events
 * - Receiving real-time guidance
 * - Preparing for chat flow
 */
export const useWebSocketEarly = (uuid, userId = null, enabled = true) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [onboardingEvents, setOnboardingEvents] = useState([]);
  const [guidance, setGuidance] = useState(null);
  const [error, setError] = useState(null);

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

  // Connect to WebSocket early (with just UUID)
  useEffect(() => {
    if (!enabled || !uuid) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    const wsUrl = getWebSocketUrl();
    websocketService.connect(wsUrl, { uuid, userId });

    // Set up event listeners
    const unsubscribeConnected = websocketService.on('connected', () => {
      console.log("✅ Early WebSocket connected with UUID:", uuid);
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
    });

    const unsubscribeDisconnected = websocketService.on('disconnected', () => {
      setIsConnected(false);
      setIsConnecting(false);
    });

    const unsubscribeOnboardingEvent = websocketService.on('onboarding_event', (payload) => {
      console.log("📋 Onboarding event received:", payload);
      setOnboardingEvents(prev => [...prev, payload]);
    });

    const unsubscribeGuidance = websocketService.on('guidance', (payload) => {
      console.log("💡 Guidance received:", payload);
      setGuidance(payload);
    });

    const unsubscribeError = websocketService.on('error', (errorData) => {
      console.error("❌ WebSocket error:", errorData);
      setError(errorData);
      setIsConnecting(false);
    });

    // Cleanup on unmount
    return () => {
      unsubscribeConnected();
      unsubscribeDisconnected();
      unsubscribeOnboardingEvent();
      unsubscribeGuidance();
      unsubscribeError();
      // Don't disconnect - keep connection alive for chat flow
    };
  }, [enabled, uuid, userId, getWebSocketUrl]);

  // Send onboarding event
  const sendOnboardingEvent = useCallback((eventType, data = {}) => {
    if (!isConnected) {
      console.warn("Cannot send onboarding event: WebSocket not connected");
      return false;
    }
    return websocketService.sendOnboardingEvent(eventType, data);
  }, [isConnected]);

  // Clear guidance
  const clearGuidance = useCallback(() => {
    setGuidance(null);
  }, []);

  return {
    isConnected,
    isConnecting,
    onboardingEvents,
    guidance,
    error,
    sendOnboardingEvent,
    clearGuidance,
  };
};

