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
const flowService = require('../services/flowService');
const { generateOpenQuestionAiReply, buildPromptPayload, generateFullPrompt } = require('../services/aiOrchestratorService');
const { queueVectorizeChat } = require('../services/vectorDbService');

class WebSocketServer {
  constructor(server, port = 3006) {
    this.port = port;
    this.wss = null;
    this.clients = new Map(); // Map of uuid -> WebSocket connection
    this.chatClients = new Map(); // Map of chatId -> Set of WebSocket connections
    
    // Create WebSocket server
    // Support both /ws (direct) and /api/chatbot/ws (via nginx proxy)
    const wsPath = process.env.WS_PATH || '/api/chatbot/ws';
    if (server) {
      // Attach to existing HTTP server
      this.wss = new WebSocket.Server({ 
        server,
        path: wsPath,
        verifyClient: this.verifyClient.bind(this)
      });
    } else {
      // Create standalone WebSocket server
      this.wss = new WebSocket.Server({ 
        port: this.port,
        path: wsPath,
        verifyClient: this.verifyClient.bind(this)
      });
    }

    this.setupEventHandlers();
    console.log(`✅ WebSocket server started on ${server ? 'HTTP server' : `port ${this.port}`}`);
  }

  /**
   * Verify client connection (authentication)
   */
   verifyClient(info,done) {
    const url = new URL(info.req.url, `http://${info.req.headers.host}`);
    const uuid = url.searchParams.get('uuid');
    
    if (!uuid) {
      // console.log('❌ WebSocket connection rejected: No UUID provided');
      // return false;
      return done(false, 401, 'No UUID provided');
    }

    // Verify user exists
    // try {
    //   const user = await User.findOne({ uuid, role: 'patient' });
    //   if (!user) {
    //     console.log(`❌ WebSocket connection rejected: User not found for UUID ${uuid}`);
    //     return false;
    //   }
    //   return true;
    // } catch (error) {
    //   console.error('❌ Error verifying WebSocket client:', error);
    //   return false;
    // }

    User.findOne({ uuid, role: 'patient' })
    .then(user => {
      if (!user) {
        return done(false, 401, 'User not found');
      }
      done(true);
    })
    .catch(err => {
      console.error(err);
      done(false, 500, 'Verification error');
    });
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
      
      case 'flow_action':
        await this.handleFlowAction(ws, payload);
        break;
      
      case 'ai_stream':
        await this.handleAiStream(ws, payload);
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
   * Handle flow action (answer to flow question)
   */
  async handleFlowAction(ws, payload) {
    const { actionType, chatId, ...answerData } = payload;
    const wsChatId = ws.chatId || chatId;

    if (!wsChatId) {
      this.sendError(ws, 'Chat ID required for flow action');
      return;
    }

    try {
      // Save user action to chat history
      const Chat = require('../../commonServer/models/Chat');
      const chat = await Chat.findById(wsChatId);
      if (!chat) {
        this.sendError(ws, 'Chat not found');
        return;
      }

      // Prepare answer payload based on action type
      let answerPayload = {};
      if (actionType === 'answer') {
        const { answerType, ...data } = answerData;
        if (answerType === 'choice') {
          answerPayload = { optionId: data.optionId, label: data.label };
          await Chat.updateOne(
            { _id: wsChatId },
            {
              $push: {
                chat_content: {
                  timestamp: new Date(),
                  type: 'user',
                  content: `CHOICE: ${data.label || data.optionId}`,
                  meta: { optionId: data.optionId, label: data.label || null },
                },
              },
            }
          );
        } else if (answerType === 'openQuestion') {
          answerPayload = { text: data.text };
          await Chat.updateOne(
            { _id: wsChatId },
            {
              $push: {
                chat_content: {
                  timestamp: new Date(),
                  type: 'user',
                  content: String(data.text),
                },
              },
            }
          );
        } else {
          // Continue/empty answer
          await Chat.updateOne(
            { _id: wsChatId },
            {
              $push: {
                chat_content: {
                  timestamp: new Date(),
                  type: 'user',
                  content: 'CONTINUE',
                },
              },
            }
          );
        }
      } else if (actionType === 'next') {
        // Just request next action, no answer needed
        answerPayload = {};
      }

      let aiMessage = null;
      if (actionType === 'answer' && answerPayload.text) {
        try {
          aiMessage = await generateOpenQuestionAiReply({
            chatId: wsChatId,
            userAnswer: answerPayload.text,
          });
          if (aiMessage) {
            await Chat.updateOne(
              { _id: wsChatId },
              {
                $push: {
                  chat_content: {
                    timestamp: new Date(),
                    type: 'bot',
                    content: String(aiMessage),
                    meta: { actionType: 'ai', source: 'ai-agent-gen' },
                  },
                },
              }
            );
          }
        } catch (err) {
          console.warn("⚠️ AI orchestrator failed (WS):", err.message);
        }
      }

      // Process the answer using flowService
      const answerResult = await flowService.answer(wsChatId, answerPayload);
      
      if (!answerResult.ok) {
        this.sendError(ws, answerResult.message || 'Failed to process flow action');
        return;
      }

      // If flow ended, update Chat status to "ended"
      if (answerResult.ended) {
        try {
          const updateResult = await Chat.findByIdAndUpdate(
            wsChatId,
            { 
              $set: {
                status: "ended",
                end_time: new Date()
              }
            },
            { new: true }
          );
          if (updateResult) {
            console.log(`✅ Chat ${wsChatId} status updated to 'ended' via WebSocket (answerResult)`);
            queueVectorizeChat(wsChatId, "ws:answerResult");
          } else {
            console.warn(`⚠️ Chat ${wsChatId} not found when trying to update status to 'ended'`);
          }
        } catch (err) {
          console.error("❌ Error updating chat status to ended:", err);
          // Don't fail the request if status update fails
        }
      }

      // Get next action
      const nextResult = await flowService.getNext(wsChatId);
      
      if (!nextResult.ok) {
        this.sendError(ws, nextResult.message || 'Failed to get next action');
        return;
      }

      // Also check if nextResult indicates flow ended
      if (nextResult.ended) {
        try {
          const updateResult = await Chat.findByIdAndUpdate(
            wsChatId,
            { 
              $set: {
                status: "ended",
                end_time: new Date()
              }
            },
            { new: true }
          );
          if (updateResult) {
            console.log(`✅ Chat ${wsChatId} status updated to 'ended' (nextResult.ended)`);
            queueVectorizeChat(wsChatId, "ws:nextResult");
          } else {
            console.warn(`⚠️ Chat ${wsChatId} not found when trying to update status to 'ended'`);
          }
        } catch (err) {
          console.error("❌ Error updating chat status to ended:", err);
        }
      }

      // Send flow update with next action
      this.send(ws, {
        type: 'flow_action',
        payload: {
          success: true,
          ended: nextResult.ended || false,
          action: nextResult.action,
          aiMessage,
          timestamp: new Date().toISOString(),
        }
      });

      // Save ALL bot actions to chat history (questions, prompts, messages, etc.)
      if (nextResult.action && !nextResult.ended) {
        const action = nextResult.action;
        let botContent = "";
        let meta = { actionType: action.type, actionId: action.id };
        
        // Format content based on action type
        if (action.type === "message") {
          botContent = typeof action.content === "string" 
            ? action.content 
            : action.content?.text || JSON.stringify(action.content || {});
        } else if (action.type === "choice") {
          const question = action.content?.question || action.content?.text || "בחר אפשרות";
          const options = action.content?.options || [];
          botContent = question;
          meta.options = options.map(opt => ({
            id: opt.id,
            label: opt.label || opt.text || opt.id
          }));
        } else if (action.type === "openQuestion") {
          botContent = action.content?.question || action.content?.text || "שאל שאלה פתוחה";
        } else if (action.type === "link") {
          botContent = action.content?.text || action.content?.question || "קישור";
          meta.url = action.content?.url || null;
        } else if (action.type === "uploadImage" || action.type === "uploadFile") {
          botContent = action.content?.caption || action.content?.text || "העלה קובץ";
          meta.uploadType = action.type;
          meta.imageUrl = action.content?.imageUrl || action.content?.url || null;
          meta.caption = action.content?.caption || action.content?.text || null;
        } else if (action.type === "endConversation") {
          botContent = typeof action.content === "string"
            ? action.content
            : action.content?.text || "סיימנו.";
        } else {
          // For any other action type, save the content as JSON
          botContent = typeof action.content === "string"
            ? action.content
            : JSON.stringify(action.content || {});
        }
        
        await Chat.updateOne(
          { _id: wsChatId },
          {
            $push: {
              chat_content: {
                timestamp: new Date(),
                type: 'bot',
                content: botContent,
                ...(Object.keys(meta).length > 0 ? { meta } : {}),
              },
            },
          }
        );
      }

      console.log(`✅ Flow action processed via WebSocket:`, { chatId: wsChatId, actionType, nextActionType: nextResult.action?.type });
    } catch (error) {
      console.error('❌ Error handling flow action:', error);
      this.sendError(ws, 'Failed to process flow action');
    }
  }

  getAiAgentWsUrl() {
    const raw = process.env.AI_AGENT_URL || 'http://localhost:3001';
    let base = raw;
    if (base.startsWith('/')) {
      base = `http://localhost:3001${base}`;
    }
    if (!/^https?:\/\//i.test(base)) {
      base = `http://${base}`;
    }
    base = base.replace(/\/$/, '');
    base = base.replace(/^http/i, 'ws');
    const path = process.env.AI_AGENT_WS_PATH || '/api/chat/ws';
    return `${base}${path}`;
  }

  async handleAiStream(ws, payload) {
    const wsChatId = ws.chatId || payload?.chatId;
    const text = payload?.text;

    if (!wsChatId || !text) {
      this.sendError(ws, 'Chat ID and text are required for AI stream');
      return;
    }

    try {
      const Chat = require('../../commonServer/models/Chat');
      const chat = await Chat.findById(wsChatId);
      if (!chat) {
        this.sendError(ws, 'Chat not found');
        return;
      }

      await Chat.updateOne(
        { _id: wsChatId },
        {
          $push: {
            chat_content: {
              timestamp: new Date(),
              type: 'user',
              content: String(text),
            },
          },
        }
      );

      const promptPayload = await buildPromptPayload({ chatId: wsChatId, userAnswer: text });
      if (!promptPayload) {
        this.sendError(ws, 'Failed to build prompt payload');
        return;
      }

      const fullPrompt = await generateFullPrompt(promptPayload);
      if (!fullPrompt) {
        this.sendError(ws, 'Failed to generate prompt');
        return;
      }

      const aiWsUrl = this.getAiAgentWsUrl();
      const aiWs = new WebSocket(aiWsUrl);
      let fullText = '';

      aiWs.on('open', () => {
        aiWs.send(JSON.stringify({
          type: 'prompt_stream',
          payload: {
            userId: promptPayload.userId,
            message: String(fullPrompt),
            rawUserText: String(text),
            conversationId: promptPayload.conversationId,
            fullPrompt: String(fullPrompt),
          },
        }));
        this.broadcastToChat(wsChatId, {
          type: 'ai_stream',
          payload: { event: 'start', chatId: wsChatId, timestamp: new Date().toISOString() },
        });
      });

      aiWs.on('message', async (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'token') {
            fullText += msg.token || '';
            this.broadcastToChat(wsChatId, {
              type: 'ai_stream',
              payload: { event: 'token', token: msg.token || '', chatId: wsChatId },
            });
          } else if (msg.type === 'done') {
            const finalText = msg.fullText || fullText;
            if (finalText) {
              await Chat.updateOne(
                { _id: wsChatId },
                {
                  $push: {
                    chat_content: {
                      timestamp: new Date(),
                      type: 'bot',
                      content: String(finalText),
                      meta: { actionType: 'ai', source: 'ai-agent-gen' },
                    },
                  },
                }
              );
            }
            this.broadcastToChat(wsChatId, {
              type: 'ai_stream',
              payload: { event: 'end', fullText: finalText, chatId: wsChatId },
            });
            aiWs.close();
          } else if (msg.type === 'error') {
            this.broadcastToChat(wsChatId, {
              type: 'ai_stream',
              payload: { event: 'error', message: msg.message || 'AI stream error', chatId: wsChatId },
            });
            aiWs.close();
          }
        } catch (err) {
          console.error('❌ AI WS parse error:', err.message);
        }
      });

      aiWs.on('error', (err) => {
        console.error('❌ AI WS error:', err.message);
        this.broadcastToChat(wsChatId, {
          type: 'ai_stream',
          payload: { event: 'error', message: err.message, chatId: wsChatId },
        });
      });
    } catch (err) {
      console.error('❌ AI stream error:', err);
      this.sendError(ws, err.message || 'AI stream failed');
    }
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