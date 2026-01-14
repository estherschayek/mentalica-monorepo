# WebSocket Integration Guide for Chatbot2

## Overview

This guide explains how WebSocket is integrated across all pages in chatbot2 to provide real-time features and improve user experience.

## Architecture

### 1. **WebSocket Service** (`src/services/websocketService.js`)
- Singleton service managing WebSocket connections
- Handles connection lifecycle, reconnection, and message routing
- Supports multiple event types: `message`, `typing`, `flow_update`, `flow_action`, `onboarding_event`, etc.

### 2. **React Hooks**

#### `useWebSocketEarly` (`src/hooks/useWebSocketEarly.js`)
- Used in **ChatbotInitial** component
- Connects early during onboarding (with just UUID)
- Handles onboarding events and real-time guidance
- **Benefits:**
  - Real-time guidance during onboarding
  - Event tracking for analytics
  - Seamless transition to chat

#### `useWebSocketFlow` (`src/hooks/useWebSocketFlow.js`)
- Used in **FlowChatPage** component
- Connects when chatId is available
- Handles flow actions, typing indicators, and real-time updates
- **Benefits:**
  - Real-time flow action updates
  - Typing indicators
  - Instant message delivery
  - Flow state synchronization

#### `useWebSocket` (`src/hooks/useWebSocket.js`)
- General-purpose hook for chat interfaces
- Can be used in any page that needs WebSocket features

## Integration Points

### 1. **ChatbotInitial** (`src/pages/ChatbotInitial/ChatbotInitial.jsx`)

**WebSocket Usage:**
- Uses `useWebSocketEarly` hook
- Connects as soon as UUID is available
- Sends onboarding events:
  - `step_*` - Step changes
  - `user_authenticated` - User login
  - `profile_completed` - Profile completion
  - `topic_selected` - Topic selection

**Benefits:**
- Real-time guidance during onboarding
- Analytics tracking
- Better user experience

**Example:**
```jsx
const { sendOnboardingEvent } = useWebSocketEarly(uuid, userId, !!uuid);

// Send event when topic is selected
sendOnboardingEvent('topic_selected', {
  userId,
  mainTopic: selectedMainTopic,
  subTopic: selectedSubTopic,
});
```

### 2. **FlowChatPage** (`src/pages/FlowChatPage/FlowChatPage.jsx`)

**WebSocket Usage:**
- Uses `useWebSocketFlow` hook
- Connects when `chatId`, `userId`, and `uuid` are available
- Sends flow actions via WebSocket (with REST fallback)
- Receives real-time flow updates
- Shows typing indicators

**Features:**
1. **Real-time Flow Actions:**
   - Choice selections sent via WebSocket
   - Text answers sent via WebSocket
   - Automatic fallback to REST if WebSocket fails

2. **Typing Indicators:**
   - Shows when user is typing
   - Shows when bot is processing
   - Real-time updates via WebSocket

3. **Connection Status:**
   - Visual indicator in header (Connected/Connecting/Offline)
   - Graceful degradation if WebSocket unavailable

4. **Real-time Flow Updates:**
   - Receives flow state changes from server
   - Updates UI automatically

**Example:**
```jsx
const {
  isConnected: wsConnected,
  typing: wsTyping,
  sendFlowAnswer,
  sendTyping,
} = useWebSocketFlow(chatId, userId, uuid, !!chatId && !!userId && !!uuid);

// Send answer via WebSocket (with REST fallback)
if (wsConnected && sendFlowAnswer) {
  sendFlowAnswer('choice', { optionId, label });
} else {
  // Fallback to REST
  await answerAction({ chatId, optionId, label });
}
```

### 3. **Chat Page** (`src/pages/Chat/index.jsx`)

**WebSocket Usage:**
- Wraps `ChatbotInitial` component
- Inherits WebSocket functionality from `ChatbotInitial`
- Can use `useWebSocket` for additional features if needed

## WebSocket Benefits

### 1. **Real-time Communication**
- Instant message delivery (no polling)
- Real-time flow updates
- Live typing indicators

### 2. **Better User Experience**
- Immediate feedback
- Connection status visibility
- Seamless transitions

### 3. **Reduced Server Load**
- No HTTP polling overhead
- Efficient bidirectional communication
- Lower latency

### 4. **Advanced Features**
- Typing indicators
- Real-time guidance
- Flow state synchronization
- Multi-device support (future)

## Server-Side WebSocket

### Connection URL
```
ws://localhost:3004/ws?uuid=USER_UUID&chatId=CHAT_ID&userId=USER_ID
```

### Message Types

#### Client → Server:
- `message` - Chat message
- `typing` - Typing indicator
- `onboarding_event` - Onboarding event
- `flow_action` - Flow action (choice, answer, etc.)

#### Server → Client:
- `connected` - Connection confirmation
- `message` - Chat message
- `typing` - Typing indicator
- `flow_update` - Flow state update
- `flow_action` - Flow action update
- `onboarding_event` - Onboarding event acknowledgment
- `guidance` - Real-time guidance
- `error` - Error message

## Best Practices

### 1. **Always Provide Fallback**
```jsx
// Try WebSocket first, fallback to REST
if (wsConnected && sendFlowAnswer) {
  sendFlowAnswer('choice', { optionId });
} else {
  await answerAction({ chatId, optionId });
}
```

### 2. **Handle Connection State**
```jsx
// Show connection status
{wsConnected && <span>● Connected</span>}
{wsConnecting && <span>● Connecting...</span>}
{!wsConnected && !wsConnecting && <span>● Offline</span>}
```

### 3. **Clean Up on Unmount**
The hooks automatically clean up WebSocket connections when components unmount.

### 4. **Error Handling**
```jsx
useEffect(() => {
  if (wsError) {
    console.error("WebSocket error:", wsError);
    // Don't show to user unless critical
  }
}, [wsError]);
```

## Environment Variables

```env
VITE_CHATBOT_API_URL=http://localhost:3004
```

The WebSocket URL is automatically derived from this:
```
ws://localhost:3004/ws
```

## Testing

1. **Check Connection:**
   - Open browser console
   - Look for "✅ WebSocket connected" message
   - Check connection status indicator in UI

2. **Test Real-time Features:**
   - Type in input field - should see typing indicator
   - Select choice - should update immediately
   - Check network tab for WebSocket messages

3. **Test Fallback:**
   - Disable WebSocket (close connection)
   - Actions should still work via REST API

## Troubleshooting

### Connection Fails
- Check that UUID exists in database
- Verify WebSocket server is running
- Check network tab for connection errors

### Messages Not Received
- Verify chatId is correct
- Check WebSocket connection status
- Look for errors in console

### Typing Indicators Not Working
- Ensure `sendTyping` is called
- Check WebSocket connection
- Verify server handles typing events

## Future Enhancements

1. **Multi-device Synchronization**
   - Sync flow state across devices
   - Real-time updates on all connected clients

2. **Presence Indicators**
   - Show when user is online/offline
   - Last seen timestamps

3. **Real-time Notifications**
   - Push notifications for important events
   - Browser notifications

4. **Advanced Analytics**
   - Real-time user behavior tracking
   - Flow completion metrics

## Summary

WebSocket integration provides:
- ✅ Real-time communication
- ✅ Typing indicators
- ✅ Connection status
- ✅ Flow state synchronization
- ✅ Graceful fallback to REST
- ✅ Better user experience
- ✅ Reduced server load

All three pages (ChatbotInitial, FlowChatPage, and Chat) benefit from WebSocket integration, providing a seamless, real-time experience throughout the user journey.

