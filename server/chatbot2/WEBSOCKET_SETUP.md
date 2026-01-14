# WebSocket Server Setup Guide

## Installation

1. **Install the `ws` package:**
   ```bash
   cd server/chatbot2
   npm install ws
   ```

## How It Works

The WebSocket server is automatically started when the Express server starts. It:
- Attaches to the same HTTP server (port 3004)
- Uses the path `/ws` for WebSocket connections
- Authenticates clients using UUID from query parameters
- Supports both early connection (just UUID) and chat connection (UUID + chatId)

## Connection URL

The client connects to:
```
ws://localhost:3004/ws?uuid=USER_UUID&chatId=CHAT_ID&userId=USER_ID
```

For early connection (during onboarding):
```
ws://localhost:3004/ws?uuid=USER_UUID
```

## Features

1. **Authentication**: Verifies UUID exists in database
2. **Chat Rooms**: Groups clients by chatId for broadcasting
3. **Message Handling**: Saves messages to database and broadcasts
4. **Typing Indicators**: Broadcasts typing status to chat room
5. **Onboarding Events**: Handles events during onboarding flow
6. **Keepalive**: Ping/pong to detect dead connections

## Message Types

### Client → Server:
- `message`: Chat message
- `typing`: Typing indicator
- `onboarding_event`: Onboarding flow event

### Server → Client:
- `connected`: Connection confirmation
- `message`: Chat message
- `typing`: Typing indicator
- `onboarding_event`: Onboarding event acknowledgment
- `guidance`: Real-time guidance during onboarding
- `error`: Error message

## Testing

1. Start the server:
   ```bash
   npm run dev
   ```

2. You should see:
   ```
   ✅ WebSocket server started on HTTP server
   ```

3. Check connection in browser console - should see:
   ```
   ✅ WebSocket connected
   ```

## Troubleshooting

- **Connection fails**: Check that UUID exists in database
- **Messages not received**: Verify chatId is correct
- **Port conflicts**: Change port in WebSocketServer constructor

