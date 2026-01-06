/**
 * WebSocket Server for Real-time Chat Communication
 * 
 * Handles:
 * - Real-time message delivery
 * - Typing indicators
 * - Avatar states
 * - Onboarding events
 * - Connection management
 */

const WebSocket = require('ws');
const { mongoose } = require('../../commonServer/db');
const User = require('../../commonServer/models/User');
const Chat = require('../../commonServer/models/Chat');

class WebSocketServer {
  constructor(server, port = 3005) {
    this.port = port;
    this.wss = null;
    this.clients = new Map(); // Map of uuid -> WebSocket connection
    this.chatClients = new Map(); // Map of chatId -> Set of WebSocket connections
    
    // Create WebSocket server
    if (server) {
      // Attach to existing HTTP server
      this.wss = new WebSocket.Server({ 
        server,
        path: '/ws',
        verifyClient: this.verifyClient.bind(this)
      });
    } else {
      // Create standalone WebSocket server
      this.wss = new WebSocket.Server({ 
        port: this.port,
        path: '/ws',
        verifyClient: this.verifyClient.bind(this)
      });
    }

    this.setupEventHandlers();
    console.log(`✅ WebSocket server started on ${server ? 'HTTP server' : `port ${this.port}`}`);
  }

  /**
   * Verify client connection (authentication)
   */
  async verifyClient(info) {
    const url = new URL(info.req.url, `http://${info.req.headers.host}`);
    const uuid = url.searchParams.get('uuid');
    
    if (!uuid) {
      console.log('❌ WebSocket connection rejected: No UUID provided');
      return false;
    }

    // Verify user exists
    try {
      const user = await User.findOne({ uuid, role: 'patient' });
      if (!user) {
        console.log(`❌ WebSocket connection rejected: User not found for UUID ${uuid}`);
        return false;
      }
      return true;
    } catch (error) {
      console.error('❌ Error verifying WebSocket client:', error);
      return false;
    }
  }

  /**
   * Setup WebSocket event handlers
   */
  setupEventHandlers() {
    this.wss.on('connection', async (ws, req) => {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const uuid = url.searchParams.get('uuid');
      const chatId = url.searchParams.get('chatId');
      const userId = url.searchParams.get('userId');

      console.log(`✅ WebSocket client connected:`, { uuid, chatId, userId });

      // Store client connection
      this.clients.set(uuid, ws);
      
      // If chatId exists, add to chat room
      if (chatId) {
        if (!this.chatClients.has(chatId)) {
          this.chatClients.set(chatId, new Set());
        }
        this.chatClients.get(chatId).add(ws);
      }

      // Store connection metadata
      ws.uuid = uuid;
      ws.chatId = chatId;
      ws.userId = userId;
      ws.isAlive = true;

      // Send connection confirmation
      this.send(ws, {
        type: 'connected',
        payload: {
          message: 'WebSocket connected successfully',
          timestamp: new Date().toISOString(),
        }
      });

      // Handle incoming messages
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString());
          await this.handleMessage(ws, message);
        } catch (error) {
          console.error('❌ Error handling WebSocket message:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      // Handle ping/pong for keepalive
      ws.on('pong', () => {
        ws.isAlive = true;
      });

      // Handle connection close
      ws.on('close', () => {
        console.log(`🔌 WebSocket client disconnected:`, { uuid, chatId });
        this.clients.delete(uuid);
        if (chatId && this.chatClients.has(chatId)) {
          this.chatClients.get(chatId).delete(ws);
          if (this.chatClients.get(chatId).size === 0) {
            this.chatClients.delete(chatId);
          }
        }
      });

      // Handle errors
      ws.on('error', (error) => {
        console.error('❌ WebSocket error:', error);
      });
    });

    // Setup ping interval for keepalive
    setInterval(() => {
      this.wss.clients.forEach((ws) => {
        if (!ws.isAlive) {
          ws.terminate();
          return;
        }
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000); // Ping every 30 seconds
  }

  /**
   * Handle incoming WebSocket messages
   */
  async handleMessage(ws, message) {
    const { type, payload } = message;

    switch (type) {
      case 'message':
        await this.handleChatMessage(ws, payload);
        break;
      
      case 'typing':
        this.handleTypingIndicator(ws, payload);
        break;
      
      case 'onboarding_event':
        await this.handleOnboardingEvent(ws, payload);
        break;
      
      default:
        console.warn('Unknown message type:', type);
        this.sendError(ws, `Unknown message type: ${type}`);
    }
  }

  /**
   * Handle chat message
   */
  async handleChatMessage(ws, payload) {
    const { message, chatId } = payload;
    
    if (!chatId || !ws.chatId) {
      this.sendError(ws, 'Chat ID required');
      return;
    }

    try {
      // Save message to database
      const chat = await Chat.findById(chatId);
      if (!chat) {
        this.sendError(ws, 'Chat not found');
        return;
      }

      // Add message to chat_content (which is an array)
      const newMessage = {
        text: message,
        sender: 'user',
        timestamp: new Date(),
      };
      
      // Ensure chat_content is an array
      if (!Array.isArray(chat.chat_content)) {
        chat.chat_content = [];
      }
      
      chat.chat_content.push(newMessage);
      await chat.save();

      // Broadcast to all clients in this chat
      this.broadcastToChat(chatId, {
        type: 'message',
        payload: {
          id: newMessage._id.toString(),
          message: newMessage.text,
          sender: 'user',
          timestamp: newMessage.timestamp.toISOString(),
        }
      }, ws); // Exclude sender

      // TODO: Get AI response and send it
      // For now, send a placeholder response
      setTimeout(() => {
        const aiMessage = {
          id: `ai-${Date.now()}`,
          message: 'Thank you for your message. AI response will be implemented here.',
          sender: 'assistant',
          timestamp: new Date().toISOString(),
        };

        this.broadcastToChat(chatId, {
          type: 'message',
          payload: aiMessage,
        });
      }, 1000);

    } catch (error) {
      console.error('❌ Error handling chat message:', error);
      this.sendError(ws, 'Failed to process message');
    }
  }

  /**
   * Handle typing indicator
   */
  handleTypingIndicator(ws, payload) {
    const { isTyping } = payload;
    const chatId = ws.chatId;

    if (!chatId) return;

    // Broadcast typing indicator to other clients in chat
    this.broadcastToChat(chatId, {
      type: 'typing',
      payload: {
        isTyping,
        userId: ws.userId,
      }
    }, ws); // Exclude sender
  }

  /**
   * Handle onboarding event
   */
  async handleOnboardingEvent(ws, payload) {
    const { eventType, ...data } = payload;
    
    console.log(`📋 Onboarding event received:`, { uuid: ws.uuid, eventType, data });

    // You can process onboarding events here
    // For example, send guidance based on the event
    
    // Example: Send guidance for certain events
    if (eventType === 'step_select_organization') {
      this.send(ws, {
        type: 'guidance',
        payload: {
          message: 'בחרו את הארגון המתאים לכם',
          step: 'select_organization',
        }
      });
    }

    // Acknowledge event
    this.send(ws, {
      type: 'onboarding_event',
      payload: {
        eventType,
        acknowledged: true,
        timestamp: new Date().toISOString(),
      }
    });
  }

  /**
   * Send message to specific client
   */
  send(ws, data) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (error) {
        console.error('❌ Error sending WebSocket message:', error);
      }
    }
  }

  /**
   * Send error to client
   */
  sendError(ws, message) {
    this.send(ws, {
      type: 'error',
      payload: {
        message,
        timestamp: new Date().toISOString(),
      }
    });
  }

  /**
   * Broadcast message to all clients in a chat room
   */
  broadcastToChat(chatId, data, excludeWs = null) {
    if (!this.chatClients.has(chatId)) {
      return;
    }

    this.chatClients.get(chatId).forEach((ws) => {
      if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(data));
        } catch (error) {
          console.error('❌ Error broadcasting to chat:', error);
        }
      }
    });
  }

  /**
   * Send message to specific user by UUID
   */
  sendToUser(uuid, data) {
    const ws = this.clients.get(uuid);
    if (ws) {
      this.send(ws, data);
    }
  }

  /**
   * Update chat room for a client
   */
  updateChatRoom(ws, chatId) {
    // Remove from old chat room
    if (ws.chatId && this.chatClients.has(ws.chatId)) {
      this.chatClients.get(ws.chatId).delete(ws);
      if (this.chatClients.get(ws.chatId).size === 0) {
        this.chatClients.delete(ws.chatId);
      }
    }

    // Add to new chat room
    ws.chatId = chatId;
    if (chatId) {
      if (!this.chatClients.has(chatId)) {
        this.chatClients.set(chatId, new Set());
      }
      this.chatClients.get(chatId).add(ws);
    }
  }

  /**
   * Get connection stats
   */
  getStats() {
    return {
      totalClients: this.clients.size,
      activeChats: this.chatClients.size,
      totalChatConnections: Array.from(this.chatClients.values())
        .reduce((sum, set) => sum + set.size, 0),
    };
  }
}

module.exports = WebSocketServer;

