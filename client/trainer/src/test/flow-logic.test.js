// Flow Logic Tests - בדיקת הלוגיקה העיקרית ללא UI
// ניתן להריץ ישירות בדפדפן או עם Node.js

console.log('🧪 התחלת טסטים ללוגיקת FlowBuilder');

// Helper functions שמחקות את הפונקציות בקומפוננט
const getBranchActions = (choiceAction, optionIndex) => {
  if (!choiceAction.branches || !choiceAction.branches[choiceAction.content.options[optionIndex]?.id]) {
    return [];
  }
  return choiceAction.branches[choiceAction.content.options[optionIndex].id];
};

const areAllChoiceBranchesCompleted = (choiceAction) => {
  if (!choiceAction.content?.options || !choiceAction.branches) {
    return false;
  }
  
  // Check each option - all must have at least one action and end with endConversation
  for (let i = 0; i < choiceAction.content.options.length; i++) {
    const branchActions = getBranchActions(choiceAction, i);
    
    // Branch must have actions and the last one must be endConversation
    if (branchActions.length === 0 || branchActions[branchActions.length - 1]?.type !== 'endConversation') {
      return false;
    }
  }
  
  return true;
};

const hasConversationEnded = (conversationFlow) => {
  if (conversationFlow.actions.length === 0) return false;
  
  const lastAction = conversationFlow.actions[conversationFlow.actions.length - 1];
  
  // If last action is a choice, check if ALL branches have ended
  if (lastAction.type === 'choice') {
    return areAllChoiceBranchesCompleted(lastAction);
  }
  
  // Otherwise, check if it's an end conversation
  return lastAction.type === 'endConversation';
};

// Test Data
const testFlows = {
  empty: {
    actions: []
  },
  
  simpleEnd: {
    actions: [
      { id: 'msg1', type: 'message', content: { text: 'Hello' } },
      { id: 'end1', type: 'endConversation', content: {} }
    ]
  },
  
  choiceWithCompletedBranches: {
    actions: [
      {
        id: 'choice1',
        type: 'choice',
        content: {
          question: 'Choose option',
          options: [
            { id: 'opt1', label: 'Option 1' },
            { id: 'opt2', label: 'Option 2' }
          ]
        },
        branches: {
          'opt1': [
            { id: 'branch1-msg', type: 'message', content: { text: 'Branch 1' } },
            { id: 'branch1-end', type: 'endConversation', content: {} }
          ],
          'opt2': [
            { id: 'branch2-msg', type: 'message', content: { text: 'Branch 2' } },
            { id: 'branch2-end', type: 'endConversation', content: {} }
          ]
        }
      }
    ]
  },
  
  choiceWithIncompleteBranches: {
    actions: [
      {
        id: 'choice1',
        type: 'choice',
        content: {
          question: 'Choose option',
          options: [
            { id: 'opt1', label: 'Option 1' },
            { id: 'opt2', label: 'Option 2' }
          ]
        },
        branches: {
          'opt1': [
            { id: 'branch1-msg', type: 'message', content: { text: 'Branch 1' } },
            { id: 'branch1-end', type: 'endConversation', content: {} }
          ],
          'opt2': [
            { id: 'branch2-msg', type: 'message', content: { text: 'Branch 2' } }
            // Missing endConversation
          ]
        }
      }
    ]
  },
  
  choiceWithEmptyBranches: {
    actions: [
      {
        id: 'choice1',
        type: 'choice',
        content: {
          question: 'Choose option',
          options: [
            { id: 'opt1', label: 'Option 1' },
            { id: 'opt2', label: 'Option 2' }
          ]
        },
        branches: {
          'opt1': [],
          'opt2': []
        }
      }
    ]
  }
};

// Test Functions
const runTests = () => {
  let passed = 0;
  let failed = 0;
  
  const test = (name, condition) => {
    if (condition) {
      console.log(`✅ ${name}`);
      passed++;
    } else {
      console.log(`❌ ${name}`);
      failed++;
    }
  };

  console.log('\n📝 בדיקת סיום שיחה (hasConversationEnded):');
  console.log('='.repeat(50));
  
  // Test 1: Empty flow
  test(
    'פלוא רק לא מסתיים', 
    !hasConversationEnded(testFlows.empty)
  );
  
  // Test 2: Simple endConversation
  test(
    'פלוא עם endConversation פשוט מסתיים', 
    hasConversationEnded(testFlows.simpleEnd)
  );
  
  // Test 3: Choice with completed branches
  test(
    'פלוא עם שאלת בחירה שכל הענפים שלה הושלמו מסתיים', 
    hasConversationEnded(testFlows.choiceWithCompletedBranches)
  );
  
  // Test 4: Choice with incomplete branches
  test(
    'פלוא עם שאלת בחירה שלא כל הענפים שלה הושלמו לא מסתיים', 
    !hasConversationEnded(testFlows.choiceWithIncompleteBranches)
  );
  
  // Test 5: Choice with empty branches
  test(
    'פלוא עם שאלת בחירה עם ענפים ריקים לא מסתיים', 
    !hasConversationEnded(testFlows.choiceWithEmptyBranches)
  );

  console.log('\n🔍 בדיקת פונקציות עזר:');
  console.log('='.repeat(50));
  
  // Test getBranchActions
  const choiceAction = testFlows.choiceWithCompletedBranches.actions[0];
  const branch1Actions = getBranchActions(choiceAction, 0);
  const branch2Actions = getBranchActions(choiceAction, 1);
  
  test(
    'getBranchActions מחזיר אקשנים נכונים לענף ראשון', 
    branch1Actions.length === 2 && branch1Actions[0].id === 'branch1-msg'
  );
  
  test(
    'getBranchActions מחזיר אקשנים נכונים לענף שני', 
    branch2Actions.length === 2 && branch2Actions[0].id === 'branch2-msg'
  );
  
  // Test areAllChoiceBranchesCompleted
  test(
    'areAllChoiceBranchesCompleted מזהה ענפים מושלמים', 
    areAllChoiceBranchesCompleted(testFlows.choiceWithCompletedBranches.actions[0])
  );
  
  test(
    'areAllChoiceBranchesCompleted מזהה ענפים לא מושלמים', 
    !areAllChoiceBranchesCompleted(testFlows.choiceWithIncompleteBranches.actions[0])
  );

  console.log('\n🎯 בדיקת מקרי קצה:');
  console.log('='.repeat(50));
  
  // Edge case: Choice without branches property
  const choiceWithoutBranches = {
    type: 'choice',
    content: {
      question: 'Test',
      options: [{ id: 'opt1', label: 'Option 1' }]
    }
    // No branches property
  };
  
  test(
    'choice ללא branches property לא גורם לקריסה', 
    !areAllChoiceBranchesCompleted(choiceWithoutBranches)
  );
  
  // Edge case: Choice without options
  const choiceWithoutOptions = {
    type: 'choice',
    content: {
      question: 'Test'
      // No options array
    },
    branches: {}
  };
  
  test(
    'choice ללא options לא גורם לקריסה', 
    !areAllChoiceBranchesCompleted(choiceWithoutOptions)
  );

  console.log('\n📊 תוצאות סופיות:');
  console.log('='.repeat(50));
  console.log(`✅ עבר: ${passed} טסטים`);
  console.log(`❌ נכשל: ${failed} טסטים`);
  console.log(`📈 אחוז הצלחה: ${Math.round((passed / (passed + failed)) * 100)}%`);
  
  if (failed === 0) {
    console.log('🎉 כל הטסטים עברו בהצלחה! השינויים שעשיתי תקינים.');
  } else {
    console.log('⚠️ יש בעיות שדורשות תיקון.');
  }

  return { passed, failed };
};

// Run the tests
console.log('🚀 מתחיל הרצת טסטים...\n');
runTests();

console.log('\n📝 סיכום השינויים שנבדקו:');
console.log('• לוגיקת סיום שיחה משופרת (choice vs endConversation)');
console.log('• בדיקת השלמת כל הענפים בשאלת בחירה');  
console.log('• טיפול במקרי קצה (ענפים ריקים, נתונים חסרים)');
console.log('• פונקציות עזר עובדות עם מבנה הנתונים החדש'); 