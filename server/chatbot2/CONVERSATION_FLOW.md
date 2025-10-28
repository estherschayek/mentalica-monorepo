# ConversationFlow Integration Documentation

## Overview

The chatbot now integrates with the existing `ConversationFlow` model to provide dynamic, branching conversation experiences based on user needs. Users are automatically connected to appropriate flows when they select their main need/topic.

## ConversationFlow Model

Located at: `server/commonServer/models/flowModel.js`

### Supported Action Types

- `choice` - Multiple choice questions with branched responses
- `openQuestion` - Open-ended text input
- `message` - Display a message to the user
- `chatgpt` - AI-powered response generation
- `uploadImage` - Image upload action
- `uploadFile` - File upload action
- `link` - Display a link
- `linkToExistingConversation` - Route to an existing conversation flow
- `linkToNewConversation` - Route to a new conversation flow
- `endConversation` - End the conversation

### Flow Structure

```javascript
{
  id: String,                    // Unique identifier
  name: String,                  // Human-readable name (used for matching)
  description: String,           // Flow description
  topic: String,                 // Main topic (used for matching)
  subTopic: String,              // Sub-topic classification
  audience: String,              // Target audience
  actions: [                     // Linear array of main flow actions
    {
      id: String,                // Unique action identifier
      type: String,              // Action type (see above)
      content: Object,           // Action-specific data
      branches: Map<String, [    // For choice actions - nested branches
        {
          id: String,
          type: String,
          content: Object
        }
      ]>
    }
  ],
  metadata: {
    createdBy: ObjectId,         // Reference to User
    specialty: String,
    subSpecialty: String
  },
  routingTable: [ObjectId],      // References to FlowRoutingAgentHelp
  createdBy: ObjectId            // Reference to User
}
```

## API Endpoints

### 1. Start Conversation with Flow

**Endpoint:** `POST /api/chat/start`

**Request Body:**
```javascript
{
  userId: "60d5ec49f1b2c8b1f8e4e1a1",
  topic: "חרדה",  // User's selected need
  ipAddress: "192.168.1.1" // Optional
}
```

**Response (Flow Found):**
```javascript
{
  success: true,
  chat: {
    id: "60d5ec49f1b2c8b1f8e4e1a2",
    topic: "חרדה",
    router_used: "Anxiety Management Flow",
    start_time: "2024-01-15T10:30:00Z"
  },
  flow: {
    id: "flow_anxiety_001",
    name: "Anxiety Management Flow",
    description: "Comprehensive anxiety management conversation",
    topic: "חרדה",
    subTopic: "Mental Health",
    audience: "patients",
    actions: [
      {
        id: "action_001",
        type: "message",
        content: {
          text: "היי, אני כאן כדי לעזור לך להתמודד עם החרדה"
        }
      },
      {
        id: "action_002",
        type: "choice",
        content: {
          question: "מה הסיבה העיקרית לחרדה שלך?",
          options: {
            "work": "עבודה",
            "relationships": "מערכות יחסים",
            "health": "בריאות"
          }
        },
        branches: {
          "work": [
            {
              id: "branch_work_001",
              type: "message",
              content: {
                text: "הבנתי, חרדה הקשורה לעבודה היא נפוצה מאוד"
              }
            }
          ],
          "relationships": [...],
          "health": [...]
        }
      }
    ],
    routingTable: [...],
    currentStep: "action_001"
  },
  hasFlow: true
}
```

**Response (No Flow Found):**
```javascript
{
  success: true,
  chat: {
    id: "60d5ec49f1b2c8b1f8e4e1a2",
    topic: "כללי",
    router_used: null,
    start_time: "2024-01-15T10:30:00Z"
  },
  hasFlow: false,
  message: "No conversation flow found for this topic. User will be prompted for therapist connection."
}
```

### 2. Get Next Action

**Endpoint:** `POST /api/chat/next-action`

**Request Body:**
```javascript
{
  chatId: "60d5ec49f1b2c8b1f8e4e1a2",
  currentActionId: "action_002",
  userResponse: "work"  // For choice actions - the selected option key
}
```

**Response (Next Action in Main Flow):**
```javascript
{
  success: true,
  nextAction: {
    id: "action_003",
    type: "openQuestion",
    content: {
      question: "ספר/י לי יותר על המצב בעבודה"
    }
  },
  isBranchAction: false
}
```

**Response (Branch Action):**
```javascript
{
  success: true,
  nextAction: {
    id: "branch_work_001",
    type: "message",
    content: {
      text: "הבנתי, חרדה הקשורה לעבודה היא נפוצה מאוד"
    },
    isBranchAction: true
  },
  branchActions: [
    {
      id: "branch_work_001",
      type: "message",
      content: {...}
    },
    {
      id: "branch_work_002",
      type: "openQuestion",
      content: {...}
    }
  ]
}
```

**Response (End of Conversation):**
```javascript
{
  success: true,
  nextAction: null,
  conversationEnded: true,
  message: "Conversation has ended"
}
```

### 3. Get Flow by Topic

**Endpoint:** `GET /api/chat/flow/:topic`

**Example:** `GET /api/chat/flow/חרדה`

**Response:**
```javascript
{
  success: true,
  flow: {
    id: "flow_anxiety_001",
    name: "Anxiety Management Flow",
    description: "Comprehensive anxiety management conversation",
    topic: "חרדה",
    subTopic: "Mental Health",
    audience: "patients",
    actions: [...],  // Full actions array with nested branches
    routingTable: [...],
    metadata: {
      createdBy: "60d5ec49f1b2c8b1f8e4e1a1",
      specialty: "Anxiety",
      subSpecialty: "Generalized Anxiety"
    },
    actionCount: 15
  }
}
```

## Flow Matching Logic

When a user selects a need/topic, the system searches for a matching ConversationFlow using the following criteria:

1. **Exact name match**: `flow.name === topic`
2. **Partial name match**: `flow.name` contains `topic` (case-insensitive)
3. **Exact topic match**: `flow.topic === topic`
4. **Partial topic match**: `flow.topic` contains `topic` (case-insensitive)

### Example Matches

**User Topic:** "חרדה"

**Will Match:**
- Flow with `name: "חרדה"`
- Flow with `name: "טיפול בחרדה"`
- Flow with `topic: "חרדה"`
- Flow with `topic: "חרדה כללית"`

**Won't Match:**
- Flow with `name: "דיכאון"`
- Flow with `topic: "stress"` (unless it contains "חרדה")

## Frontend Implementation

### Starting Conversation with Flow

```javascript
import { startConversation } from '@/api/chatApi';

// After user selects topic
const response = await startConversation(userId, selectedTopic, ipAddress);

if (response.hasFlow) {
  // Flow found - use the flow structure
  const flow = response.flow;
  const firstAction = flow.actions[0];
  
  // Display first action to user
  displayAction(firstAction);
} else {
  // No flow - ask about therapist connection
  askAboutTherapistConnection();
}
```

### Navigating Through Flow

```javascript
import { getNextAction } from '@/api/chatApi';

// When user responds to an action
const handleUserResponse = async (currentActionId, userResponse) => {
  const response = await getNextAction(chatId, currentActionId, userResponse);
  
  if (response.conversationEnded) {
    // End conversation
    endConversation();
  } else if (response.nextAction) {
    // Display next action
    displayAction(response.nextAction);
    
    if (response.isBranchAction && response.branchActions) {
      // Branch navigation - store branch actions for sequential display
      queueBranchActions(response.branchActions);
    }
  } else {
    // No more actions - offer therapist connection or end
    offerTherapistConnection();
  }
};
```

### Handling Different Action Types

```javascript
const displayAction = (action) => {
  switch (action.type) {
    case 'message':
      // Display message to user
      showMessage(action.content.text);
      break;
      
    case 'choice':
      // Display multiple choice options
      showChoices(action.content.question, action.content.options);
      break;
      
    case 'openQuestion':
      // Display text input for open-ended response
      showTextInput(action.content.question);
      break;
      
    case 'chatgpt':
      // Send to AI for response
      sendToAI(action.content);
      break;
      
    case 'uploadImage':
    case 'uploadFile':
      // Show file upload UI
      showFileUpload(action.type);
      break;
      
    case 'link':
      // Display link
      showLink(action.content.url, action.content.text);
      break;
      
    case 'linkToExistingConversation':
    case 'linkToNewConversation':
      // Route to another flow
      routeToFlow(action.content.flowId);
      break;
      
    case 'endConversation':
      // End conversation
      endConversation();
      break;
  }
};
```

## Database Setup

### Creating Flows

```javascript
const ConversationFlow = require('./server/commonServer/models/flowModel');

const anxietyFlow = await ConversationFlow.create({
  id: 'flow_anxiety_001',
  name: 'חרדה',  // Matches user need
  description: 'Flow for anxiety management',
  topic: 'חרדה',
  subTopic: 'בריאות נפש',
  audience: 'patients',
  actions: [
    {
      id: 'action_001',
      type: 'message',
      content: {
        text: 'שלום, אני כאן כדי לעזור לך להתמודד עם החרדה'
      }
    },
    {
      id: 'action_002',
      type: 'choice',
      content: {
        question: 'מה הסיבה העיקרית לחרדה שלך?',
        options: {
          'work': 'עבודה',
          'relationships': 'מערכות יחסים',
          'health': 'בריאות'
        }
      },
      branches: new Map([
        ['work', [
          {
            id: 'branch_work_001',
            type: 'message',
            content: {
              text: 'חרדה הקשורה לעבודה היא נפוצה מאוד'
            }
          }
        ]],
        ['relationships', [...]],
        ['health', [...]]
      ])
    },
    {
      id: 'action_003',
      type: 'openQuestion',
      content: {
        question: 'ספר/י לי יותר על המצב'
      }
    }
  ],
  metadata: {
    createdBy: userId,
    specialty: 'Mental Health',
    subSpecialty: 'Anxiety'
  },
  createdBy: userId,
  routingTable: []
});
```

## Fallback Behavior

If no ConversationFlow is found for a topic:

1. System checks for legacy Router model (backward compatibility)
2. If no Router found either, conversation continues without flow
3. User is prompted with: "האם תרצה/י בשיחת וידאו עם מטפל אנושי?"
4. Therapist matching is attempted if user agrees

## Benefits

1. **Dynamic Conversations**: Rich, branching conversations based on user responses
2. **Database-Driven**: Flows can be updated without code changes
3. **Flexible Structure**: Supports multiple action types and nested branches
4. **Backward Compatible**: Falls back to legacy Router system
5. **Scalable**: Easy to add new flows for different needs
6. **AI Integration**: Supports ChatGPT and other AI actions
7. **Multi-Media**: Supports images, files, videos, and links

## Future Enhancements

- Visual flow editor for therapists/admins
- A/B testing different flow variations
- Analytics on flow effectiveness
- Dynamic flow modification based on user feedback
- Multi-language flow support
- Flow templates for common scenarios
