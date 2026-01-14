# Chatbot Architecture Improvement Plan

## Current Issues
1. **HTTP Polling**: Using REST API calls for messages (not real-time)
2. **No WebSocket Support**: Cannot support real-time features like typing indicators, avatars
3. **Limited State Management**: Basic Zustand store without message management
4. **No Avatar Support**: Architecture doesn't support avatar integration
5. **Component Structure**: Chat components are not well organized

## Proposed Architecture

### 1. WebSocket Service Layer
**File**: `src/services/websocketService.js`
- Singleton WebSocket service
- Connection management with auto-reconnect
- Message routing
- Event system for components

### 2. React Hooks
**File**: `src/hooks/useWebSocket.js`
- `useWebSocket`: Main hook for WebSocket integration
- Handles connection lifecycle
- Manages messages, typing indicators, avatar state

### 3. Enhanced State Management
**File**: `src/stores/chatStore.enhanced.js`
- Extended Zustand store
- Message management
- Avatar state
- Connection status
- Persistence for user data

### 4. Component Structure
```
src/components/Chat/
├── ChatInterface.jsx      # Main chat container
├── ChatHeader.jsx         # Header with connection status
├── MessageList.jsx        # Message display
├── MessageInput.jsx       # Input with typing indicator
├── Avatar.jsx             # Avatar component
└── MessageBubble.jsx     # Individual message
```

### 5. Backend Requirements

#### WebSocket Server Setup
```javascript
// server/chatbot2/websocket/server.js
const WebSocket = require('ws');

const wss = new WebSocket.Server({ 
  port: 3005,
  path: '/ws'
});

wss.on('connection', (ws, req) => {
  const { chatId, userId } = parseQuery(req.url);
  
  // Handle messages
  ws.on('message', (data) => {
    const message = JSON.parse(data);
    handleMessage(ws, message, chatId, userId);
  });
  
  // Send typing indicators
  // Send avatar states
  // Broadcast messages
});
```

#### Message Types
- `message`: Text message
- `typing`: Typing indicator
- `avatar_state`: Avatar animation/state
- `message_status`: Message delivery status
- `error`: Error messages

## Implementation Steps

### Phase 1: WebSocket Infrastructure
1. ✅ Create WebSocket service
2. ✅ Create useWebSocket hook
3. ✅ Update chat store
4. ⏳ Backend WebSocket server

### Phase 2: Component Refactoring
1. ✅ Create ChatInterface component
2. ⏳ Create MessageList component
3. ⏳ Create MessageInput component
4. ⏳ Create Avatar component
5. ⏳ Create ChatHeader component

### Phase 3: Integration
1. ⏳ Integrate WebSocket into ChatFlow
2. ⏳ Add typing indicators
3. ⏳ Add avatar support
4. ⏳ Add message status indicators

### Phase 4: Polish
1. ⏳ Error handling
2. ⏳ Loading states
3. ⏳ Reconnection UI
4. ⏳ Message persistence

## Benefits

1. **Real-time Communication**: Instant message delivery
2. **Avatar Support**: Ready for avatar integration
3. **Better UX**: Typing indicators, message status
4. **Scalable**: Easy to add new features
5. **Maintainable**: Clear separation of concerns

## Migration Path

1. Keep existing REST API as fallback
2. Gradually migrate to WebSocket
3. Support both during transition
4. Remove REST API once stable

