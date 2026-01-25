import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chat.js';
import agentDecisionRoutes from './routes/agentDecisionRoutes.js';
import promptRoutes from './routes/prompts.js';
import { initializeAdvancedSystem } from './modules/empathyAgent.js';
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

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);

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
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT} (basic mode)`);
    });
  }
}

startServer();
