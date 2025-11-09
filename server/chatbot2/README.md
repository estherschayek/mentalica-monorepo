# 📦 Mentalica Chatbot2 Service

## 🧠 תיאור הרכיב
Backend API service for the Mentalica conversational AI chatbot2. Manages user identification, conversation flow, AI integration, therapist matching, and automated feedback emails.

## 👤 בעל/ת אחריות
Mentalica Development Team

## 📌 תחומי אחריות
- User identification (new and returning users via IP)
- Conversation management and word count tracking
- Topic-based router selection
- AI integration for open-ended responses
- Therapist matching based on specialization
- Automated feedback email sending
- Complete conversation history storage

## 🗂 תלות בתיקיות אחרות
- `../commonServer/models/` – User, Chat, Router models
- `../commonServer/utils/` – Mailer utilities
- Email service (nodemailer)
- AI service endpoint (configurable)

## 🛠 טכנולוגיות/כלים
- Node.js v18+
- Express v5
- MongoDB with Mongoose
- Nodemailer for emails
- Axios for AI service calls

## 📦 Installation

```bash
npm install
```

## 🔧 Environment Setup

Create `.env` file:
```env
MONGODB_URI=your_mongodb_uri
PORT=3004
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
AI_ENDPOINT=http://localhost:3001/api/chat
APP_URL=http://localhost:3000
```

## 🌱 Database Seeding

Seed default routers (חרדה, דכדוך, בדידות, etc.):
```bash
npm run seed
```

## 🚀 Running the Service

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

Server starts on `http://localhost:3004`

## 📡 API Endpoints

### User Authentication (OTP-based)
- `POST /api/chat/send-otp` - Send OTP code to email
- `POST /api/chat/verify-otp` - Verify OTP and identify/create user

### User Management (Legacy)
- `POST /api/chat/identify` - Identify/create user (legacy IP-based)
- `GET /api/chat/user/:userId/history` - Chat history

### Conversation
- `POST /api/chat/start` - Start conversation
- `POST /api/chat/message` - Send message
- `POST /api/chat/end` - End conversation

### Topics & Routing
- `GET /api/chat/topics` - Get available topics from Need model (fetches dynamically from database)
- `POST /api/chat/select-topic` - Select topic

### Conversation Flow Navigation (NEW)
- `POST /api/chat/next-action` - Get next action in conversation flow based on current action and user response
- `GET /api/chat/flow/:topic` - Get full conversation flow by topic (includes all nested branches)

### Therapist Matching
- `POST /api/chat/request-therapist` - Request therapist

### AI
- `POST /api/chat/ai-response` - AI response

## 💾 Data Models

**Chat**: Conversation history with word tracking, status, therapist assignment
**Router**: Flow configurations with trigger keywords and specialization mapping (legacy)
**User**: Extended with gender, birthYear, ipAddress for chatbot
**Need**: Distress types/topics (code, nameHeb, nameEng) fetched dynamically for topic selection
**ConversationFlow**: Hybrid flow structure with nested branches, supports multiple action types (choice, openQuestion, message, chatgpt, uploadImage, uploadFile, link, linkToExistingConversation, linkToNewConversation, endConversation)

## 🚧 הערות פיתוח
- Word limit: 500 words per conversation
- OTP-based email authentication for user identification
- Topics fetched dynamically from Need model instead of hardcoded values
- **ConversationFlow integration**: Users automatically connected to flows based on their selected need
- Flow matching: Uses name or topic field (exact or partial case-insensitive match)
- Full nested branch support for dynamic routing within flows
- Therapist matching by specialization (majorSpecialization/secondSpecialization)
- Automated feedback email after conversation ends
- Router flow configuration stored as JSON in flow_config field (legacy)
- Future: Integrate with Notification Center for therapist assignments