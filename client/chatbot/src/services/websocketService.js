/**
 * WebSocket Service for Real-time Chat Communication
 * 
 * This service handles:
 * - WebSocket connection management
 * - Message sending/receiving
 * - Connection state management
 * - Reconnection logic
 * - Avatar/typing indicators support
 */

class WebSocketService {
  constructor() {
    this.ws = null;
    this.baseUrl = null; // Store the base WebSocket URL
    this.connectionParams = null; // Store connection parameters
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.listeners = new Map();
    this.isConnecting = false;
    this.isConnected = false;
  }

  /**
   * Connect to WebSocket server
   * @param {string} url - WebSocket server URL
   * @param {Object} params - Connection parameters
   * @param {string} params.chatId - Current chat ID (optional)
   * @param {string} params.userId - Current user ID (optional)
   * @param {string} params.uuid - User UUID (required for early connection)
   * @param {string} params.sessionId - Session ID (optional)
   */
  connect(url, params = {}) {
    const { chatId, userId, uuid, sessionId } = params;
    
    // UUID is required for connection
    if (!uuid) {
      console.warn("WebSocket connection requires UUID");
      return;
    }
    
    // Create connection identifier for comparison
    const connectionId = `${url}-${chatId || ''}-${userId || ''}-${uuid}`;
    
    // Check if already connected with same parameters
    if (this.isConnecting || (this.isConnected && this.baseUrl === url && 
        JSON.stringify(this.connectionParams) === JSON.stringify({ chatId, userId, uuid, sessionId }))) {
      console.log("WebSocket already connected or connecting");
      return;
    }

    // Store base URL and params separately
    this.baseUrl = url;
    this.connectionParams = { chatId, userId, uuid, sessionId };
    this.isConnecting = true;

    try {
      // Add query parameters for authentication
      const wsUrl = new URL(url);
      wsUrl.searchParams.set('uuid', uuid); // UUID is always required
      if (chatId) wsUrl.searchParams.set('chatId', chatId);
      if (userId) wsUrl.searchParams.set('userId', userId);
      if (sessionId) wsUrl.searchParams.set('sessionId', sessionId);

      const finalUrl = wsUrl.toString();
      console.log("🔌 Connecting to WebSocket:", finalUrl);
      this.ws = new WebSocket(finalUrl);

      this.ws.onopen = () => {
        console.log("✅ WebSocket connected", { chatId, userId, uuid });
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.emit('connected', { chatId, userId, uuid });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
          this.emit('error', { type: 'parse_error', error });
        }
      };

      this.ws.onerror = (error) => {
        console.error("❌ WebSocket error:", error);
        this.isConnecting = false;
        this.emit('error', { type: 'connection_error', error });
      };

      this.ws.onclose = (event) => {
        console.log("WebSocket closed", event.code, event.reason);
        this.isConnected = false;
        this.isConnecting = false;
        this.emit('disconnected', { code: event.code, reason: event.reason });

        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
          console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})...`);
          setTimeout(() => {
            // Use stored baseUrl and connectionParams for reconnection
            if (this.baseUrl && this.connectionParams) {
              this.connect(this.baseUrl, this.connectionParams);
            }
          }, delay);
        }
      };
    } catch (error) {
      console.error("Error creating WebSocket:", error);
      this.isConnecting = false;
      this.emit('error', { type: 'connection_error', error });
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  handleMessage(data) {
    const { type, payload } = data;

    switch (type) {
      case 'message':
        this.emit('message', payload);
        break;
      case 'typing':
        this.emit('typing', payload);
        break;
      case 'avatar_state':
        this.emit('avatar_state', payload);
        break;
      case 'message_status':
        this.emit('message_status', payload);
        break;
      case 'onboarding_event':
        // For onboarding flow events
        this.emit('onboarding_event', payload);
        break;
      case 'guidance':
        // Real-time guidance during onboarding
        this.emit('guidance', payload);
        break;
      case 'flow_update':
        // Real-time flow state updates
        this.emit('flow_update', payload);
        break;
      case 'flow_action':
        // Real-time flow action updates
        this.emit('flow_action', payload);
        break;
      case 'ai_stream':
        this.emit('ai_stream', payload);
        break;
      case 'error':
        this.emit('error', payload);
        break;
      default:
        console.warn("Unknown message type:", type);
    }
  }

  /**
   * Send message through WebSocket
   */
  sendMessage(message, metadata = {}) {
    if (!this.isConnected || !this.ws) {
      console.error("WebSocket not connected");
      return false;
    }

    try {
      const payload = {
        type: 'message',
        payload: {
          message,
          timestamp: new Date().toISOString(),
          ...metadata,
        },
      };
      this.ws.send(JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error("Error sending message:", error);
      this.emit('error', { type: 'send_error', error });
      return false;
    }
  }

  /**
   * Send typing indicator
   */
  sendTyping(isTyping) {
    if (!this.isConnected || !this.ws) return false;

    try {
      this.ws.send(JSON.stringify({
        type: 'typing',
        payload: { isTyping },
      }));
      return true;
    } catch (error) {
      console.error("Error sending typing indicator:", error);
      return false;
    }
  }

  /**
   * Send onboarding event (for early connection phase)
   */
  sendOnboardingEvent(eventType, data = {}) {
    if (!this.isConnected || !this.ws) return false;

    try {
      this.ws.send(JSON.stringify({
        type: 'onboarding_event',
        payload: {
          eventType,
          timestamp: new Date().toISOString(),
          ...data,
        },
      }));
      return true;
    } catch (error) {
      console.error("Error sending onboarding event:", error);
      return false;
    }
  }

  /**
   * Send generic message (for flow actions, etc.)
   */
  send(type, payload = {}) {
    if (!this.isConnected || !this.ws) {
      console.error("WebSocket not connected");
      return false;
    }

    try {
      this.ws.send(JSON.stringify({
        type,
        payload: {
          timestamp: new Date().toISOString(),
          ...payload,
        },
      }));
      return true;
    } catch (error) {
      console.error(`Error sending ${type}:`, error);
      this.emit('error', { type: 'send_error', error });
      return false;
    }
  }

  /**
   * Subscribe to events
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Emit event to all listeners
   */
  emit(event, data) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    if (this.ws) {
      this.ws.close(1000, "Client disconnect");
      this.ws = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.baseUrl = null;
    this.connectionParams = null;
    this.reconnectAttempts = 0;
  }

  /**
   * Get connection state
   */
  getState() {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      reconnectAttempts: this.reconnectAttempts,
    };
  }
}

// Export singleton instance
export default new WebSocketService();

