Flow Builder (Trainer)
======================

Overview
--------
- UI for creating and editing conversation flows (tree of actions with choice branches).
- Persists flows via trainer backend services (`flowService` → Mongo flow model).
- Supports nested branching, option-level parent linkage, and mixed action types (choice, message, openQuestion, etc.).

Key Concepts
------------
- Action: node with `id`, `type`, `content`, optional `branches`, and `parentId`.
- Choice action: has `content.options[]`; each option also carries `parentId` of its owning choice.
- Branch: actions under a specific choice option, identified by option `id`.
- Path: `[choiceActionId, optionId]` used by UI/state to place new child actions.

Core Files
----------
- `useFlowBuilderState.js`: orchestrates flow state, adds actions (`addActionToBranch`), saves to backend.
- `utils/flowUtils.js`: tree mutation helpers (add child to branch).
- `components/BranchEditor/*`: renders actions and creator for branches.
- `components/NavigationSidebar/flowTreeUtils.js`: builds navigation tree for sidebar.
- Server: `server/trainer/utils/flowNormalizer.js` (preserves `parentId`, normalizes branches), `server/commonServer/models/flowModel.js` (schema).

Data Shape (simplified)
-----------------------
- Flow: `{ id, name, description, actions: Action[] }`
- Action (non-choice): `{ id, type, content, parentId }`
- Action (choice): `{ id, type: "choice", content: { question, options: [{ id, label, parentId: <choiceId> }] }, branches: { [optionId]: Action[] }, parentId }`

Adding Actions (frontend)
-------------------------
1) `NewActionCreator` builds form data; choice options get `parentId` = new choice action id.
2) `handleAddNewAction` in `useFlowBuilderState` builds `newAction` and calls `addActionToBranch(actions, path, newAction)`.
3) `addActionToBranch` appends the child into `branches[optionId]` and sets `parentId` to the branch/option context.
4) Updated flow is sent to backend via `saveFlowAction`.

Persistence Pipeline (backend)
------------------------------
- Incoming flow actions are normalized by `normalizeActionsFromClient`: keeps provided `parentId`, converts branches to `Map`, re-injects `parentId` for deeper levels when missing.
- Mongoose schemas store actions; `_id` is disabled on `content` to avoid extra ObjectIds; `parentId` is indexed on branch actions.

Using conversationFlow in a chatbot
-----------------------------------
1) Load flow: fetch by `id` (trainer backend exposes getFlow).
2) Start at top-level `actions[0]` (or whichever entry point you define).
3) Render the current action by `type`:
   - `choice`: show `content.question` and options list (`content.options`).
   - `message`/`openQuestion`/others: render and collect user input as needed.
4) On user selecting a choice option:
   - Resolve the option by `id`.
   - Move to the branch actions under `branches[optionId]` (array in order).
5) Maintain a stack/path so you can traverse depth-first; each child action’s `parentId` can be used to verify or reconstruct the path.
6) End the conversation when you hit an `endConversation` action or run out of branch actions.

Minimal traversal pseudo-code
-----------------------------
- Load `flow.actions`.
- For each step:
  - If action.type === "choice":
    - present `action.content.options`.
    - on selection with `optionId`, set `queue = action.branches[optionId]`.
  - Else handle the action and continue to next in current queue.
  - If queue exhausts, pop/return as per your navigation strategy.

Gotchas
-------
- Always use option `id` (not label) to pick the branch.
- Choice options already have `parentId`; do not strip it server-side.
- `branches` may be `Map` on the server; convert to plain object when needed (`Object.fromEntries`).
- Ensure new choice actions initialize empty arrays for every option branch.

Extending
---------
- Add new action types by updating allowed types in `flowModel` and renderer components.
- For analytics/path reconstruction, rely on `parentId` chains plus the chosen option ids.
# FlowBuilder: Architectural Documentation

## 1. Overview

The FlowBuilder is a React component that allows therapists to create complex conversation trees with multiple branching paths that can split repeatedly. It enables the construction of interactive dialogue flows where each choice can lead to different conversation branches, creating a tree-like structure of therapeutic conversations.

## 2. Architectural Principles

### Parent Controller Pattern
The FlowBuilder follows a "smart parent, dumb children" architecture where the main FlowBuilder component acts as the central controller that manages all state and logic, while child components are simple presentational components that receive data via props and communicate back via callbacks.

### Single Source of Truth
- **Content Truth**: The `conversationFlow` object serves as the single source of truth for all conversation content
- **Navigation Truth**: The `contextStack` array serves as the single source of truth for navigation state

### Unidirectional Data Flow
Data flows in one direction: from the parent FlowBuilder down to children via props, and from children back to parent via callback functions. This ensures predictable state management and makes debugging easier.

## 3. Code Structure and Logic

### FlowBuilder/index.jsx (The Conductor)
**Role**: Main orchestrator component responsible for:
- Rendering the UI layout and structure
- Passing props to child components
- Managing the overall application flow

**Key Props it Receives**:
- State values from `useFlowBuilderState` hook
- Derived state for UI decisions
- Event handlers for user interactions

### hooks/useFlowBuilderState.js (The Brain)
**Role**: Central state management and business logic hub containing:
- All React state management (`useState`)
- Side effects (`useEffect`)
- Complex business logic and handlers
- State calculations and derived values (`useMemo`)

**Key Features**:
- Manages conversation flow data structure
- Handles navigation state via context stack
- Provides all event handlers for user interactions
- Calculates UI state (isCreatingMode, isEditingBranch, etc.)

### utils/flowUtils.js (The Toolbox)
**Role**: Pure utility functions for tree traversal and manipulation containing:
- Recursive functions for working with nested data structures
- Helper functions for finding and updating specific nodes
- Flow completion logic and validation

**Key Functions**:
- `findChoiceActionById`: Recursively searches for choice actions
- `addActionToBranch`: Adds new actions to specific branches
- `areAllBranchesComplete`: Checks if all branches of a choice are complete
- `computeNextContextAfterEnd`: Determines navigation after ending conversations

## 4. UI Components Breakdown

### BranchNavigator
**Role**: Displays and manages the currently active choice/question node

**Key Props**:
- `value`: Current form data or saved junction content
- `onChange`: Handles form input changes
- `onSave`: Saves the current choice/question
- `isDisabled`: Controls whether the form is editable
- `activeOptionId`: Currently selected option for highlighting
- `onSelectOption`: Handles option selection for navigation

### BranchEditor
**Role**: Manages the currently active branch, showing both action history and creation tools

**Key Props**:
- `actions`: Array of actions in the current branch
- `selectedOption`: Currently selected action type for creation
- `actionOptions`: Available action types for dropdown
- `onAddNewAction`: Handles adding new actions to the branch
- `isComplete`: Whether the current branch is finished
- `contextTitle`: Display title for the current context

### NewActionCreator
**Role**: Provides dropdown selection and form for creating new actions

**Key Props**:
- `options`: Available action types
- `selectedOption`: Currently selected action type
- `onSelectOption`: Handles dropdown selection
- `addNewAction`: Creates new action in the branch
- `willCompleteFlow`: Whether this action will complete the entire flow

### ActionList
**Role**: Displays read-only history of actions within the current branch

**Key Props**:
- `actions`: Array of actions to display
- Shows each action in read-only mode
- Displays action type labels using centralized translation

### ActionRenderer
**Role**: Dynamic factory component that renders appropriate form based on action type

**Key Props**:
- `action`: Type of action to render
- `onSave`: Save handler for the action
- `isDisabled`: Whether the form is disabled
- `value`: Current form values
- `onChange`: Form change handler
- `willCompleteFlow`: Special handling for end conversation
- `isReadOnly`: Whether to show read-only view

### Individual Action Components
**Role**: Specific form components for each action type:
- `ChoiceAction`: Multi-option choice creation
- `MessageAction`: Simple text message creation
- `OpenQuestionAction`: Open-ended question creation
- `ChatGPTAction`: AI-powered response creation
- `ImageUploadAction`: Image upload with caption
- `FileUploadAction`: File upload with description
- `LinkAction`: URL link creation
- `LinkToExistingConversationAction`: Link to other conversations
- `EndConversationAction`: Conversation termination with dynamic button text

## 5. Data Flow Examples

### Example A: Adding a Nested Choice Action

1. **User selects "Choice" from dropdown** in NewActionCreator
2. **onSelectOption is called** and updates state in useFlowBuilderState
3. **ActionRenderer displays ChoiceAction form** with input fields for question and options
4. **User fills form and clicks "Save"**
5. **onAddNewAction is called** with the form data
6. **Logic in useFlowBuilderState**:
   - Updates conversationFlow with new choice action
   - Pushes new context to contextStack (navigates to new choice)
7. **Components re-render** with new props and UI updates to show the new choice

### Example B: Clicking "Back" Navigation

1. **User clicks back button** in SubHeader
2. **onPrev function is called**, which triggers navigateUp
3. **Logic in useFlowBuilderState**:
   - Pops current context from contextStack
   - Updates derived state (isEditingBranch, junctionToDisplay, etc.)
4. **Components re-render** and UI "moves up" one level in the tree

### Example C: Flow Completion Detection

1. **User adds final endConversation** action to last branch
2. **onAddNewAction is called** with endConversation data
3. **computeNextContextAfterEnd is called** to determine next state
4. **areAllBranchesComplete is called** recursively to check entire tree
5. **Flow completion is detected** and willCompleteFlow becomes true
6. **EndConversationAction shows** "Complete Flow and Save" button text
7. **User clicks save** and entire flow is marked complete

## 6. Key Technical Concepts

### Context Stack Navigation
The `contextStack` array maintains navigation state where each element represents:
- `choiceActionId`: ID of the choice being navigated
- `activeOptionId`: Currently selected option/branch

This enables deep navigation into nested conversation trees while maintaining breadcrumb trail.

### Recursive Tree Traversal
All tree operations use recursive functions to handle arbitrarily deep nesting:
- Finding specific nodes by ID
- Adding actions to specific branches
- Checking completion status at all levels

### Smart Completion Logic
The system intelligently determines when branches are "complete" by understanding that:
- A branch ending in `endConversation` is complete
- A branch ending in another `choice` is complete only if that nested choice is fully complete
- Empty branches are never complete

This enables proper handling of complex nested conversation structures.
