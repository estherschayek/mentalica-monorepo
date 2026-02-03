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
    const raw = (import.meta.env.VITE_CHATBOT_API_URL || "/api/chatbot").trim();
    let apiUrl = raw;

    // If production domain but API URL points to localhost, override to current origin
    if (typeof window !== "undefined") {
      const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      if (!isLocalHost && /localhost|127\.0\.0\.1/i.test(apiUrl)) {
        apiUrl = `${window.location.origin}/api/chatbot`;
      }
    }

    // If relative, prefix with current origin
    if (apiUrl.startsWith("/")) {
      apiUrl = `${window.location.origin}${apiUrl}`;
    }

    // If missing protocol, infer it
    if (!/^https?:\/\//i.test(apiUrl)) {
      const isLocalhost = /^localhost(:\d+)?/i.test(apiUrl);
      apiUrl = `${isLocalhost ? "http" : "https"}://${apiUrl}`;
    }

    // If someone set the SPA base (e.g. https://domain.com/chatbot), strip it
    if (apiUrl.includes("/chatbot") && !apiUrl.includes("/api/chatbot")) {
      apiUrl = apiUrl.replace(/\/chatbot\/?$/, "");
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

