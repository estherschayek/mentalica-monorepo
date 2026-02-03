export const flowBuilderTranslations = {
  he: {
    // Flow details
    newFlow: 'נתב חדש',
    newFlowDescription: 'נתב חדש שלך',
    generalAudience: 'כללי',
    allAges: 'כל הגילאים',
    mentalHealth: 'בריאות הנפש',
    recovery: 'החלמה',



    //general
    conversationEndedMessage: 'יצירת השיחה הסתיימה בהצלחה',
    branchCompletedMessage: 'הענף הזה הושלם! תוכל כעת לעבור לבניית הענף הבא.',
    continueToNextAnswer: 'המשך לתשובה {{answerName}}',
    continueForAnswer: 'המשך עבור התשובה: "{{answerText}}"',
    moveToNextBranchMessage: 'עברת לשלב הבא בענף. המשך בבנייה או בחר ענף אחר.',
    
    // Navigation Sidebar
    flowOverview: 'סקירת הנתב 🔹',
    flowJoinction: 'עריכת צומת ✏️',
    flowBranch: 'עריכת ענף 🌿',
    flowIsEmpty: 'הנתב ריק - הוסף פעולות כדי לראות אותן כאן',
    
    // Branch Editor
    savedActions: 'פעולות בענף זה ({{count}})',
    noActionsInBranch: 'אין עדיין פעולות בענף זה.',
    mainConversationFlow: 'מהלך השיחה הראשי',
    
    // Flow completion  
    flowCompleted: 'בניית הנתב הושלמה בהצלחה!',
    allBranchesComplete: 'כל הענפים הושלמו עם פעולות סיום.',
    createNewFlow: 'צור נתב חדש',
    saveCompleteFlow: 'שמירה סופית',
    
    // Debug messages
    endOfConversation: 'סוף שיחה',
    unknown: 'לא ידוע',
    level: 'רמה',
    rootNotInBranchMode: 'ROOT (לא במצב בניית ענפים)',
    answerNumbers: {
      1: 'הראשונה',
      2: 'השנייה', 
      3: 'השלישית',
      4: 'הרביעית'
    },

    //dropdown
    typeOfAction: 'סוג הפעולה',
    selectAction: 'בחר סוג פעולה',
    // Action types
    actionTypes: {
      choice: 'שאלת בחירה',
      openQuestion: 'שאלה פתוחה',
      message: 'הודעה',
      chatGPT: 'חיפוש ב-ChatGPT',
      uploadImage: 'העלאת תמונה',
      uploadFile: 'העלאת קובץ',
      link: 'העלאת קישור',
      linkToExistingConversation: 'קישור לשיחה קיימת',
      linkToNewConversation: 'קישור לשיחה חדשה',
      endConversation: 'סיום שיחה'
    },

    // Action content
    actionContent: {
      question: 'שאלה',
      options: 'אפשרויות',
      url: 'כתובת URL',
      title: 'כותרת',
      description: 'תיאור',
      content: 'תוכן',
      answerType: 'סוג תשובה',
      response: 'תשובה',
      hasResponse: 'יש תשובה',
      selectedFile: 'קובץ נבחר',
      caption: 'כיתוב',
      hasImage: 'יש תמונה',
      hasFile: 'יש קובץ',
      endMessage: 'הודעת סיום',
      isEndAction: 'פעולת סיום',
      timestamp: 'חותמת זמן',
      text: 'טקסט'
    },

    // Navigation
    next: 'הבא',
    previous: 'הקודם',
    canGoBack: 'אפשר לחזור',
    canGoForward: 'אפשר להמשיך',
    hasConversationEnded: 'השיחה הסתיימה',

    // swall alert
    cannotDeleteLastOptionTitle:'פעולה לא אפשרית',
    cannotDeleteLastOption: 'לא ניתן למחוק את האפשרות האחרונה. חייבת להיות לפחות אפשרות אחת.',
    ok: 'אישור',
    confirmDeleteTitle: 'אישור מחיקה',
    confirmDeleteOption:`האם את בטוחה שברצונך למחוק את הענף  ? פעולה זו תמחק גם את כל הפעולות בענף.`,
    delete: 'מחק',
    cancel: 'ביטול',
    confirmDeleteAction:`האם את בטוחה שברצונך למחוק את הפעולה הזו? פעולה זו תמחק גם את כל הפעולות התלויות בה.`,
    confirmDeleteChoice:`האם את בטוחה שברצונך למחוק את אפשרות הבחירה הזו? פעולה זו תמחק גם את כל הפעולות התלויות בה.`,
    choiceDeleted: 'אפשרות הבחירה נמחקה בהצלחה.',
    optionDeleted: 'האפשרות נמחקה בהצלחה.',
    actionDeleted: 'הפעולה נמחקה בהצלחה.'
    


  },
  en: {
    // Flow details
    newFlow: 'New Flow',
    newFlowDescription: 'Your new flow',
    generalAudience: 'General',
    allAges: 'All Ages',
    mentalHealth: 'Mental Health',
    recovery: 'Recovery',



    //general
    conversationEndedMessage: 'Conversation created successfully',
    branchCompletedMessage: 'This branch is completed! You can now move to building the next branch.',
    continueToNextAnswer: 'Continue to {{answerName}} Answer',
    continueForAnswer: 'Continue for answer: "{{answerText}}"',
    
    // Navigation Sidebar
    flowOverview: 'Flow Overview 🔹',
    flowJoinction: 'Edit Junction ✏️',
    flowBranch: 'Edit Branch 🌿',
    flowIsEmpty: 'Flow is empty - add actions to see them here',
    
    // Branch Editor
    savedActions: 'Saved Actions ({{count}})',
    noActionsInBranch: 'No actions in this branch yet.',
    mainConversationFlow: 'Main Conversation Flow',
    
    // Flow completion
    flowCompleted: 'Flow building completed successfully!',
    allBranchesComplete: 'All branches completed with end actions.',
    createNewFlow: 'Create New Flow',
    saveCompleteFlow: 'Save Complete Flow',
    
    // Debug messages
    endOfConversation: 'End of conversation',
    unknown: 'Unknown',
    level: 'Level',
    rootNotInBranchMode: 'ROOT (not in branch building mode)',
    answerNumbers: {
      1: 'First',
      2: 'Second',
      3: 'Third', 
      4: 'Fourth'
    },

    //dropdown
    typeOfAction: 'Type of Action',
    selectAction: 'Select Action Type',

    // Action types
    actionTypes: {
      choice: 'Choice Question',
      openQuestion: 'Open Question',
      message: 'Message',
      chatGPT: 'ChatGPT Search',
      uploadImage: 'Upload Image',
      uploadFile: 'Upload File',
      link: 'Upload Link',
      linkToExistingConversation: 'Link to Existing Conversation',
      linkToNewConversation: 'Link to New Conversation',
      endConversation: 'End Conversation'
    },

    // Action content
    actionContent: {
      question: 'Question',
      options: 'Options',
      url: 'URL',
      title: 'Title',
      description: 'Description',
      content: 'Content',
      answerType: 'Answer Type',
      response: 'Response',
      hasResponse: 'Has Response',
      selectedFile: 'Selected File',
      caption: 'Caption',
      hasImage: 'Has Image',
      hasFile: 'Has File',
      endMessage: 'End Message',
      isEndAction: 'Is End Action',
      timestamp: 'Timestamp',
      text: 'Text'
    },

    // Navigation
    next: 'Next',
    previous: 'Previous',
    canGoBack: 'Can Go Back',
    canGoForward: 'Can Go Forward',
    hasConversationEnded: 'Conversation Has Ended',

    // swal alert
cannotDeleteLastOptionTitle: 'Action Not Possible',
cannotDeleteLastOption: 'The last option cannot be deleted. There must be at least one option.',
ok: 'OK',
confirmDeleteTitle: 'Delete Confirmation',
confirmDeleteOption: 'Are you sure you want to delete this branch? This action will also delete all actions within the branch.',
delete: 'Delete',
cancel: 'Cancel',
confirmDeleteAction: 'Are you sure you want to delete this action? This action will also delete all actions that depend on it.',
confirmDeleteChoice: 'Are you sure you want to delete this choice option? This action will also delete all actions that depend on it.',
choiceDeleted: 'The choice option was deleted successfully.',
optionDeleted: 'The option was deleted successfully.',
actionDeleted: 'The action was deleted successfully.'
  }

  
}; 