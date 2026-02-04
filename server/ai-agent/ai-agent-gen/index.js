import "./loadEnv.js";
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import OpenAI from 'openai';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chat.js';
import agentDecisionRoutes from './routes/agentDecisionRoutes.js';
import promptRoutes from './routes/prompts.js';
import { initializeAdvancedSystem } from './modules/empathyAgent.js';
import { createNewConversation, addMessageToConversation, getConversation } from './modules/conversationStore.js';
import { existsSync } from 'fs';
import path from 'path';

// טעינת משתני סביבה - עדיפות ל-.env.local בפיתוח

// Load env vars with preference to .env.local, fallback to .env (local dir, then repo root)
const cwd = process.cwd();
const candidatePaths = [
  path.join(cwd, '.env.local'),
  path.join(cwd, '.env'),
  path.join(cwd, '..', '.env.local'),
  path.join(cwd, '..', '.env'),
  path.join(cwd, '..', '..', '.env.local'),
  path.join(cwd, '..', '..', '.env'),
];

const envPath = candidatePaths.find((p) => existsSync(p));
if (envPath) {
  dotenv.config({ path: envPath, override: true });
  console.log(`📁 נטען ${envPath}`);
} else {
  console.warn('⚠️ לא נמצא קובץ .env/.env.local');
}

// הדפסת debug למפתח OpenAI (רק חלק מהמפתח)
const apiKey = process.env.OPENAI_API_KEY;
if (apiKey) {
  const maskedKey = apiKey.substring(0, 7) + '*'.repeat(12) + apiKey.substring(apiKey.length - 4);
  console.log('🔑 OpenAI API Key נטען:', maskedKey);
} else {
  console.error('❌ OpenAI API Key לא נמצא!');
}

const app = express();
const PORT = process.env.PORT || 3001;
const WS_PATH = process.env.AI_AGENT_WS_PATH || '/api/chat/ws';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/chat/agent-decisions', agentDecisionRoutes);
app.use('/api/chat/prompts', promptRoutes);

// Health check
app.get('/health', async (req, res) => {
  try {
    // בדיקת מצב המונגו
    const { isMongoConnected } = await import('./modules/conversationStore.js');
    const mongoStatus = isMongoConnected();

    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'Mentalica Backend',
      mongodb: {
        connected: mongoStatus,
        mode: mongoStatus ? 'persistent' : 'memory'
      }
    });
  } catch (error) {
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'Mentalica Backend',
      mongodb: {
        connected: false,
        mode: 'memory',
        error: error.message
      }
    });
  }
});

async function startServer() {
  try {
    console.log("🔧 מאתחל מערכת מתקדמת...");
    const initResult = await initializeAdvancedSystem();

    if (initResult.success) {
      if (initResult.mongoConnected) {
        console.log("✅ המערכת המתקדמת מוכנה עם MongoDB");
      } else {
        console.log("⚠️ המערכת המתקדמת מוכנה במצב זיכרון (ללא MongoDB)");
      }
    } else {
      console.log("⚠️ המערכת פועלת במצב פשוט");
    }

    const server = http.createServer(app);
    const wss = new WebSocketServer({ server, path: WS_PATH });

    wss.on('connection', (ws) => {
      ws.on('message', async (raw) => {
        try {
          const message = JSON.parse(raw.toString());
          if (message.type !== 'prompt_stream') {
            ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
            return;
          }

          const payload = message.payload || {};
          const { userId, message: prompt, conversationId, rawUserText, fullPrompt } = payload;
          if (!userId || typeof userId !== 'string' || userId.trim() === '' || userId === 'unknown') {
            ws.send(JSON.stringify({ type: 'error', message: 'Invalid userId' }));
            return;
          }
          if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
            ws.send(JSON.stringify({ type: 'error', message: 'Missing prompt' }));
            return;
          }

          let currentConversationId = conversationId;
          if (currentConversationId) {
            const existing = await getConversation(currentConversationId);
            if (!existing) currentConversationId = null;
          }
          if (!currentConversationId) {
            currentConversationId = await createNewConversation(userId);
          }

          const userContent = rawUserText || prompt;
          await addMessageToConversation(currentConversationId, {
            type: 'user',
            content: userContent,
            metadata: { fullPrompt: fullPrompt || null, step: 'stream' }
          });

          const model = process.env.OPENAI_STREAM_MODEL || "gpt-4o-mini";
          const startedAt = Date.now();
          let fullText = "";

          const controller = new AbortController();
          ws.on('close', () => controller.abort());

          ws.send(JSON.stringify({ type: 'start' }));

          const stream = await openai.chat.completions.create({
            model,
            messages: [{ role: "user", content: String(fullPrompt || prompt) }],
            stream: true
          }, { signal: controller.signal });

          for await (const part of stream) {
            const token = part.choices?.[0]?.delta?.content || "";
            if (!token) continue;
            fullText += token;
            ws.send(JSON.stringify({ type: 'token', token }));
          }

          await addMessageToConversation(currentConversationId, {
            type: 'agent',
            content: fullText,
            aiModel: model,
            processingTime: Date.now() - startedAt,
            metadata: { step: 'stream' }
          });

          ws.send(JSON.stringify({ type: 'done', fullText }));
        } catch (error) {
          console.error('❌ WS streaming error:', error);
          try {
            ws.send(JSON.stringify({ type: 'error', message: error.message }));
          } catch (sendErr) {}
        }
      });
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🔌 AI WS stream path: ${WS_PATH}`);

      // הצגת סטטוס המערכת
      if (initResult.mongoConnected) {
        console.log("💾 MongoDB: זמין");
      } else {
        console.log("💾 MongoDB: לא זמין (משתמש בזיכרון זמני)");
      }
    });
  } catch (error) {
    console.error("❌ שגיאה בהפעלת השרת:", error);
    // גם אם יש שגיאה, נדליק את השרת במצב בסיסי
    const server = http.createServer(app);
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT} (basic mode)`);
    });
  }
}

startServer();
