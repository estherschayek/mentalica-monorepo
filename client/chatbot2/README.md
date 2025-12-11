# Chatbot (conversationFlow-driven)

This chatbot renders and runs `conversationFlow` trees created in the trainer Flow Builder. It guides the user through onboarding (language, gender, date of birth, name), saves the user, asks for emotion/need, selects the relevant flow, and then continues the conversation by traversing the chosen flow.

## Goal
Implement a robust, stateful chat experience driven by stored conversation flows with branching choices.

## Key Data
- `conversationFlow`: array of actions with optional choice branches (see Flow Builder README).
- `UserModel`: persisted user profile after onboarding.
- Needs/Emotions: fetched from DB tables/collections and offered as choices.

## Step-by-step implementation guide
1) Load opening flow for onboarding  
   - Fetch the designated “opening” flow (language prompt). Keep a `session` object with `currentFlowId`, `actionPath`, `stack`, and collected answers.

2) Ask preferred language  
   - Render the first choice (`content.question` + `options`).  
   - On user selection, record language in session and advance to the chosen branch (`branches[optionId]`).

3) Ask gender, dateOfBirth, name  
   - Continue through subsequent actions (could be choice or input types).  
   - Store interim answers in session state.

4) Persist user  
   - Once name + gender + dateOfBirth + language gathered, call `UserModel` create API and store the returned user id in session. Handle retries and duplicate prevention (idempotent by a client-side token if needed).

5) Ask for emotion/need  
   - Fetch needs/emotions from DB (expose an API like `GET /api/needs` / `GET /api/emotions`).  
   - Render as a choice action; on selection, store the chosen `needId`/`emotionId`.

6) Select the relevant flow  
   - Map the chosen need/emotion to a flow (by `topic`, `subTopic`, or a lookup table).  
   - Set `currentFlowId` to the selected flow and reset the traversal cursor to its root actions.

7) Traverse the flow  
   - Maintain a queue/stack of actions for the current branch.  
   - For each action:
     - `choice`: present `content.question` and `options`; on selection, jump into `branches[optionId]`.  
     - Other types (`message`, `openQuestion`, etc.): render and collect input; then move to next action in the current branch.  
   - Stop when branch array is exhausted or you hit `endConversation`.
   - Use `parentId` and the option id to rebuild path if you need breadcrumbs or back navigation.

8) Store conversation state  
   - Persist session progress (flow id, current action index, collected answers) so reconnects can resume.  
   - Log interactions if analytics are required.

9) Error handling and fallbacks  
   - If a flow or branch is missing, fallback to a safe “sorry, please try again” message and reset to the opening flow.  
   - Validate that `branches[optionId]` exists; initialize empty arrays when missing.

## Minimal traversal sketch
```js
// assume flow.actions is normalized (branches as plain objects)
function runStep(state, userInput) {
  const { queue } = state; // current branch actions
  const action = queue[0];
  if (!action) return { ...state, done: true };

  if (action.type === 'choice') {
    if (!userInput) return { prompt: action.content.question, options: action.content.options };
    const branch = action.branches[userInput.optionId] || [];
    return { ...state, queue: [...branch, ...queue.slice(1)] };
  }

  // handle other action types then advance
  return { ...state, queue: queue.slice(1) };
}
```

## Integration points
- API to fetch flows by id/topic/subTopic.
- API to fetch needs/emotions.
- API to create user (gender, dob, name, language).
- Session store (server or client) to persist progress and answers.
- Reuse before reinventing: review `commonClient` and `commonServer` for shared utils, API wrappers, models, and validators that can be leveraged instead of duplicating logic.

## Testing checklist
- Onboarding captures language, gender, dob, name and creates a user once.  
- Needs/emotions list comes from DB and selection switches to the correct flow.  
- Branching follows chosen option ids; no missing `branches[optionId]` errors.  
- Resuming a session restores position in the flow.  
- Non-choice actions render and advance correctly; `endConversation` stops the chat.  
- Handles unknown flow/branch gracefully with a fallback message.  

## Ownership
- Chatbot folders (client and server) are under Bracha’s responsibility. She may change whatever she needs to support the chatbot experience.  

Good Luck!
If you have anyquestion please feel free to reach me out,
Esther Schayek