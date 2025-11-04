// HybridChatSystem.js - מערכת השיחה ההיברידית המלאה

import { useState, useEffect, useRef } from 'react';
import useChatStore from '../../stores/chatStore';

// ====================================
// 🌐 API Services
// ====================================

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class HybridChatAPI {
  constructor() {
    this.userId = null;
    this.conversationId = null;
    this.currentFlowId = null;
  }

  setUser(userId) {
    this.userId = userId;
  }

  /**
   * 1️⃣ התאמת נתב למשתמש לפי נושא
   */
  async matchFlow(userData) {
    try {
      const response = await fetch(`${API_URL}/flows/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: userData.selectedTopic,
          userId: this.userId,
          age: userData.birthYear ? new Date().getFullYear() - userData.birthYear : null,
          gender: userData.gender
        })
      });

      const data = await response.json();
      
      if (data.success && data.flow) {
        this.currentFlowId = data.flow._id || data.flow.id;
        return {
          success: true,
          flow: data.flow,
          matchScore: data.matchScore || 100
        };
      }
      
      throw new Error(data.error || 'לא נמצא נתב מתאים');
    } catch (error) {
      console.error('[HybridAPI] שגיאה בהתאמת נתב:', error);
      throw error;
    }
  }

  /**
   * 2️⃣ התחלת שיחה עם נתב
   */
  async startConversation(flowId, userData) {
    try {
      const response = await fetch(`${API_URL}/hybrid/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          flowId: flowId,
          userData: userData
        })
      });

      const data = await response.json();
      
      if (data.success) {
        this.conversationId = data.conversationId;
        return {
          success: true,
          conversationId: data.conversationId,
          firstAction: data.firstAction,
          welcomeMessage: data.welcomeMessage
        };
      }
      
      throw new Error(data.error || 'שגיאה בהתחלת שיחה');
    } catch (error) {
      console.error('[HybridAPI] שגיאה בהתחלת שיחה:', error);
      throw error;
    }
  }

  /**
   * 3️⃣ שליחת תשובה ל-action נוכחי
   */
  async sendResponse(response, currentActionId, currentContext) {
    try {
      const apiResponse = await fetch(`${API_URL}/hybrid/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          conversationId: this.conversationId,
          flowId: this.currentFlowId,
          response: response,
          currentActionId: currentActionId,
          context: currentContext
        })
      });

      const data = await apiResponse.json();
      
      if (data.success) {
        return {
          success: true,
          nextAction: data.nextAction,
          aiResponse: data.aiResponse, // אם זה היה openQuestion
          context: data.context,
          isComplete: data.isComplete
        };
      }
      
      throw new Error(data.error || 'שגיאה בעיבוד תשובה');
    } catch (error) {
      console.error('[HybridAPI] שגיאה בשליחת תשובה:', error);
      throw error;
    }
  }

  /**
   * 4️⃣ סיום שיחה
   */
  async endConversation(feedback = null) {
    try {
      const response = await fetch(`${API_URL}/hybrid/end/${this.conversationId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId, feedback })
      });

      return await response.json();
    } catch (error) {
      console.error('[HybridAPI] שגיאה בסיום שיחה:', error);
      throw error;
    }
  }
}

// ====================================
// 🧭 Flow Navigator - ניהול ניווט בנתב
// ====================================

class FlowNavigator {
  constructor(flow) {
    this.flow = flow;
    this.contextStack = []; // Stack של branches שנכנסנו אליהם
    this.currentActionIndex = 0;
    this.history = []; // היסטוריית כל ה-actions שעברנו
  }

  /**
   * קבלת ה-action הנוכחי
   */
  getCurrentAction() {
    // אם אנחנו בתוך branch (contextStack לא ריק)
    if (this.contextStack.length > 0) {
      const currentContext = this.contextStack[this.contextStack.length - 1];
      const parentChoice = this.findChoiceById(currentContext.choiceId);
      
      if (parentChoice && parentChoice.branches) {
        const branch = parentChoice.branches.get(currentContext.selectedOptionId);
        if (branch && branch[currentContext.actionIndex]) {
          return branch[currentContext.actionIndex];
        }
      }
      
      return null;
    }
    
    // אחרת, action מהרמה הראשית
    return this.flow.actions[this.currentActionIndex] || null;
  }

  /**
   * מעבר ל-action הבא
   */
  moveToNextAction(userResponse = null, selectedOptionId = null) {
    const currentAction = this.getCurrentAction();
    
    if (!currentAction) {
      return { action: null, isComplete: true };
    }

    // שמירת התשובה בהיסטוריה
    this.history.push({
      action: currentAction,
      response: userResponse,
      timestamp: new Date(),
      context: [...this.contextStack]
    });

    // טיפול בסוגי actions שונים
    switch (currentAction.type) {
      case 'choice':
        return this.handleChoiceAction(currentAction, selectedOptionId);
      
      case 'endConversation':
        return this.handleEndAction();
      
      default:
        // כל ה-actions האחרים (message, openQuestion, image, וכו')
        return this.moveToNextSequentialAction();
    }
  }

  /**
   * טיפול ב-choice action
   */
  handleChoiceAction(choiceAction, selectedOptionId) {
    if (!selectedOptionId) {
      throw new Error('חייב לבחור אפשרות ב-choice action');
    }

    // נכנס ל-branch של האפשרות שנבחרה
    this.contextStack.push({
      choiceId: choiceAction.id,
      selectedOptionId: selectedOptionId,
      actionIndex: 0
    });

    // קבלת ה-action הראשון ב-branch
    const branch = choiceAction.branches.get(selectedOptionId);
    if (!branch || branch.length === 0) {
      // אין actions ב-branch - חוזרים אחורה
      this.contextStack.pop();
      return this.moveToNextSequentialAction();
    }

    return {
      action: branch[0],
      isComplete: false,
      context: [...this.contextStack]
    };
  }

  /**
   * טיפול ב-endConversation
   */
  handleEndAction() {
    // אם אנחנו בתוך branch
    if (this.contextStack.length > 0) {
      // יוצאים מה-branch הנוכחי
      this.contextStack.pop();
      
      // אם עדיין יש branches, ממשיכים
      if (this.contextStack.length > 0) {
        return this.moveToNextSequentialAction();
      }
      
      // אחרת, ממשיכים ברמה הראשית
      this.currentActionIndex++;
      const nextAction = this.flow.actions[this.currentActionIndex];
      
      return {
        action: nextAction || null,
        isComplete: !nextAction,
        context: []
      };
    }

    // אם אנחנו ברמה הראשית - השיחה הסתיימה
    return { action: null, isComplete: true };
  }

  /**
   * מעבר ל-action הבא ברצף (לא choice)
   */
  moveToNextSequentialAction() {
    // אם אנחנו בתוך branch
    if (this.contextStack.length > 0) {
      const currentContext = this.contextStack[this.contextStack.length - 1];
      const parentChoice = this.findChoiceById(currentContext.choiceId);
      const branch = parentChoice.branches.get(currentContext.selectedOptionId);
      
      // מעבר ל-action הבא ב-branch
      currentContext.actionIndex++;
      
      if (currentContext.actionIndex < branch.length) {
        return {
          action: branch[currentContext.actionIndex],
          isComplete: false,
          context: [...this.contextStack]
        };
      } else {
        // סיימנו את ה-branch - יוצאים ממנו
        this.contextStack.pop();
        return this.moveToNextSequentialAction();
      }
    }

    // ברמה הראשית
    this.currentActionIndex++;
    const nextAction = this.flow.actions[this.currentActionIndex];
    
    return {
      action: nextAction || null,
      isComplete: !nextAction,
      context: []
    };
  }

  /**
   * מציאת choice action לפי ID
   */
  findChoiceById(choiceId) {
    // חיפוש ברמה הראשית
    for (const action of this.flow.actions) {
      if (action.id === choiceId && action.type === 'choice') {
        return action;
      }
      
      // חיפוש רקורסיבי ב-branches
      if (action.type === 'choice' && action.branches) {
        for (const [optionId, branch] of action.branches.entries()) {
          const found = this.findInBranch(branch, choiceId);
          if (found) return found;
        }
      }
    }
    
    return null;
  }

  /**
   * חיפוש רקורסיבי ב-branch
   */
  findInBranch(branch, choiceId) {
    for (const action of branch) {
      if (action.id === choiceId && action.type === 'choice') {
        return action;
      }
      
      if (action.type === 'choice' && action.branches) {
        for (const [optionId, subBranch] of action.branches.entries()) {
          const found = this.findInBranch(subBranch, choiceId);
          if (found) return found;
        }
      }
    }
    
    return null;
  }

  /**
   * קבלת ההיסטוריה המלאה
   */
  getHistory() {
    return this.history;
  }

  /**
   * קבלת התוכן הנוכחי (למצגת למשתמש)
   */
  getCurrentContext() {
    return {
      stack: this.contextStack,
      actionIndex: this.currentActionIndex,
      totalActions: this.flow.actions.length
    };
  }
}

// ====================================
// 📱 Main React Component
// ====================================

const HybridChatMessagesContainer = () => {
  const { getUserData } = useChatStore();
  const userData = getUserData();
  
  // Refs
  const apiRef = useRef(null);
  const navigatorRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentFlow, setCurrentFlow] = useState(null);
  const [currentAction, setCurrentAction] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isConversationEnded, setIsConversationEnded] = useState(false);
  const [error, setError] = useState(null);

  // ====================================
  // 🎬 Initialization
  // ====================================
  
  useEffect(() => {
    initializeHybridChat();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeHybridChat = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('[HybridChat] מתחיל אתחול...');

      // 1. יצירת userId אם לא קיים
      let userId = userData?.userId;
      if (!userId) {
        userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        console.warn('[HybridChat] userId לא נמצא, יוצר חדש:', userId);
      }

      // 2. אתחול API
      apiRef.current = new HybridChatAPI();
      apiRef.current.setUser(userId);

      // 3. התאמת נתב
      console.log('[HybridChat] מתאים נתב לנושא:', userData?.selectedTopic);
      const matchResult = await apiRef.current.matchFlow(userData);
      
      if (!matchResult.success) {
        throw new Error('לא נמצא נתב מתאים לנושא שנבחר');
      }

      setCurrentFlow(matchResult.flow);
      console.log('[HybridChat] נתב נמצא:', matchResult.flow.name);

      // 4. יצירת Navigator
      navigatorRef.current = new FlowNavigator(matchResult.flow);

      // 5. התחלת שיחה בשרת
      const startResult = await apiRef.current.startConversation(
        matchResult.flow._id || matchResult.flow.id,
        userData
      );

      // 6. הוספת הודעת קבלת פנים
      if (startResult.welcomeMessage) {
        addBotMessage(startResult.welcomeMessage, 'welcome');
      }

      // 7. קבלת ה-action הראשון
      const firstAction = navigatorRef.current.getCurrentAction();
      setCurrentAction(firstAction);

      // 8. הצגת ה-action הראשון
      if (firstAction) {
        await displayAction(firstAction);
      }

      setIsInitialized(true);
      console.log('[HybridChat] אתחול הושלם בהצלחה');

    } catch (error) {
      console.error('[HybridChat] שגיאה באתחול:', error);
      setError(error.message || 'שגיאה באתחול המערכת');
      
      // הצג הודעת שגיאה ידידותית
      addBotMessage(
        'מצטערים, יש בעיה טכנית בהתחברות. אנא רענן את הדף ונסה שוב. 🙏',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ====================================
  // 📨 Message Handling
  // ====================================

  const displayAction = async (action) => {
    if (!action) return;

    console.log('[HybridChat] מציג action:', action.type);

    switch (action.type) {
      case 'message':
        addBotMessage(action.content.content);
        // עבור ישירות ל-action הבא
        setTimeout(() => moveToNext(), 500);
        break;

      case 'choice':
        addBotMessage(action.content.question, action.id, { 
          type: 'choice',
          options: action.content.options 
        });
        break;

      case 'openQuestion':
        addBotMessage(action.content.question, action.id, { 
          type: 'openQuestion' 
        });
        break;

      case 'uploadImage':
        addBotMessage('', action.id, {
          type: 'image',
          url: action.content.imageUrl || action.content.url,
          caption: action.content.caption
        });
        setTimeout(() => moveToNext(), 1000);
        break;

      case 'uploadFile':
        addBotMessage(action.content.description || 'קובץ מצורף', action.id, {
          type: 'file',
          url: action.content.fileUrl,
          fileName: action.content.fileName
        });
        setTimeout(() => moveToNext(), 1000);
        break;

      case 'link':
        addBotMessage(action.content.text || 'קישור', action.id, {
          type: 'link',
          url: action.content.url
        });
        setTimeout(() => moveToNext(), 1000);
        break;

      case 'chatGPT':
        // AI מגיב ישירות
        addBotMessage(action.content.response);
        setTimeout(() => moveToNext(), 800);
        break;

      case 'endConversation':
        await handleEndConversation(action.content.endMessage);
        break;

      default:
        console.warn('[HybridChat] סוג action לא מוכר:', action.type);
        moveToNext();
    }
  };

  const handleUserResponse = async (response, selectedOptionId = null) => {
    if (!response && !selectedOptionId) return;

    try {
      setIsLoading(true);

      // 1. הוסף הודעת משתמש
      if (response) {
        addUserMessage(response);
      }

      // 2. שלח לשרת (לשמירה ו-AI אם צריך)
      const apiResponse = await apiRef.current.sendResponse(
        response || selectedOptionId,
        currentAction.id,
        navigatorRef.current.getCurrentContext()
      );

      // 3. אם יש תשובת AI (openQuestion), הצג אותה
      if (apiResponse.aiResponse) {
        addBotMessage(apiResponse.aiResponse, null, { isAI: true });
      }

      // 4. עבור ל-action הבא
      const moveResult = navigatorRef.current.moveToNextAction(
        response || selectedOptionId,
        selectedOptionId
      );

      if (moveResult.isComplete) {
        // השיחה הסתיימה
        await handleConversationComplete();
      } else if (moveResult.action) {
        setCurrentAction(moveResult.action);
        await displayAction(moveResult.action);
      }

    } catch (error) {
      console.error('[HybridChat] שגיאה בטיפול בתשובה:', error);
      addBotMessage(
        'מצטער, הייתה בעיה בעיבוד התשובה. אנא נסה שוב. 🙏',
        null,
        { isError: true }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const moveToNext = () => {
    handleUserResponse('__auto__', null);
  };

  // ====================================
  // 🏁 End Handling
  // ====================================

  const handleEndConversation = async (endMessage) => {
    addBotMessage(endMessage);
    
    const finalMessage = '\n\nתודה על השיחה! בקרוב תקבל מייל עם בקשת משוב. 💙';
    
    setTimeout(() => {
      addBotMessage(finalMessage, 'final');
      setIsConversationEnded(true);
    }, 1000);

    // עדכן שרת
    try {
      await apiRef.current.endConversation();
    } catch (error) {
      console.error('[HybridChat] שגיאה בסיום שיחה:', error);
    }
  };

  const handleConversationComplete = async () => {
    const completeMessage = 'השיחה הסתיימה בהצלחה! אני מקווה שהצלחתי לעזור. ✨';
    await handleEndConversation(completeMessage);
  };

  // ====================================
  // 💬 Message Helpers
  // ====================================

  const addUserMessage = (text) => {
    setChatHistory(prev => [...prev, {
      id: `user-${Date.now()}`,
      message: text,
      sender: 'user',
      timestamp: new Date().toISOString()
    }]);
  };

  const addBotMessage = (text, messageId = null, metadata = null) => {
    setChatHistory(prev => [...prev, {
      id: messageId || `bot-${Date.now()}`,
      message: text,
      sender: 'bot',
      timestamp: new Date().toISOString(),
      ...metadata
    }]);
  };

  // ====================================
  // 🎨 Event Handlers
  // ====================================

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && inputValue.trim() && !isLoading) {
      e.preventDefault();
      handleUserResponse(inputValue.trim());
      setInputValue('');
    }
  };

  const handleSendClick = () => {
    if (inputValue.trim() && !isLoading) {
      handleUserResponse(inputValue.trim());
      setInputValue('');
    }
  };

  const handleChoiceClick = (optionId) => {
    if (!isLoading) {
      const option = currentAction.content.options.find(opt => opt.id === optionId);
      if (option) {
        addUserMessage(option.label);
      }
      handleUserResponse(null, optionId);
    }
  };

  // ====================================
  // 🎨 Render Helpers
  // ====================================

  const renderMessage = (msg) => {
    const isUser = msg.sender === 'user';
    
    // רינדור בסיסי
    if (!msg.type) {
      return (
        <div key={msg.id} style={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          marginBottom: '12px'
        }}>
          <div style={{
            maxWidth: '70%',
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: isUser ? '#007bff' : '#f1f1f1',
            color: isUser ? 'white' : 'black',
            direction: 'rtl'
          }}>
            {msg.message}
          </div>
        </div>
      );
    }

    // רינדור מיוחד לפי סוג
    return (
      <div key={msg.id} style={{ marginBottom: '16px' }}>
        {msg.type === 'choice' && renderChoiceMessage(msg)}
        {msg.type === 'image' && renderImageMessage(msg)}
        {msg.type === 'file' && renderFileMessage(msg)}
        {msg.type === 'link' && renderLinkMessage(msg)}
      </div>
    );
  };

  const renderChoiceMessage = (msg) => (
    <div style={{ direction: 'rtl' }}>
      <div style={{
        padding: '10px 14px',
        borderRadius: '12px',
        backgroundColor: '#f1f1f1',
        marginBottom: '8px'
      }}>
        {msg.message}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {msg.options.map(option => (
          <button
            key={option.id}
            onClick={() => handleChoiceClick(option.id)}
            disabled={isLoading}
            style={{
              padding: '10px',
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              textAlign: 'right'
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderImageMessage = (msg) => (
    <div style={{ textAlign: 'center' }}>
      <img 
        src={msg.url} 
        alt={msg.caption || 'תמונה'} 
        style={{ maxWidth: '100%', borderRadius: '8px' }}
      />
      {msg.caption && (
        <div style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
          {msg.caption}
        </div>
      )}
    </div>
  );

  const renderFileMessage = (msg) => (
    <a 
      href={msg.url} 
      target="_blank" 
      rel="noopener noreferrer"
      style={{ 
        display: 'block',
        padding: '10px 14px',
        backgroundColor: '#f1f1f1',
        borderRadius: '12px',
        color: '#007bff',
        textDecoration: 'none'
      }}
    >
      📄 {msg.fileName || 'הורד קובץ'}
    </a>
  );

  const renderLinkMessage = (msg) => (
    <a 
      href={msg.url} 
      target="_blank" 
      rel="noopener noreferrer"
      style={{
        display: 'block',
        padding: '10px 14px',
        backgroundColor: '#f1f1f1',
        borderRadius: '12px',
        color: '#007bff'
      }}
    >
      🔗 {msg.message}
    </a>
  );

  const shouldShowInput = () => {
    if (!currentAction || isConversationEnded || isLoading) return false;
    return currentAction.type === 'openQuestion';
  };

  // ====================================
  // 🎨 Main Render
  // ====================================

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      maxWidth: '800px',
      margin: '0 auto',
      backgroundColor: 'white'
    }}>
      {/* Error Banner */}
      {error && (
        <div style={{
          padding: '12px',
          backgroundColor: '#fee',
          color: '#c33',
          textAlign: 'center',
          borderBottom: '1px solid #fcc'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Messages Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        backgroundColor: '#f8f9fa'
      }}>
        {chatHistory.map(renderMessage)}
        
        {isLoading && (
          <div style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
            טלי כותבת...
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      {shouldShowInput() && (
        <div style={{
          display: 'flex',
          gap: '8px',
          padding: '16px',
          borderTop: '1px solid #ddd'
        }}>
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="הקלד את תשובתך..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '24px',
              fontSize: '16px',
              direction: 'rtl'
            }}
          />
          <button
            onClick={handleSendClick}
            disabled={isLoading || !inputValue.trim()}
            style={{
              padding: '12px 24px',
              backgroundColor: isLoading ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '24px',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? '⏳' : 'שלח'}
          </button>
        </div>
      )}

      {/* Conversation Ended */}
      {isConversationEnded && (
        <div style={{
          textAlign: 'center',
          padding: '32px'
        }}>
          <h3>השיחה הסתיימה</h3>
          <p style={{ color: '#666', marginBottom: '16px' }}>
            תודה על השיתוף. אנחנו כאן בשבילך תמיד.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 24px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            🔄 התחל שיחה חדשה
          </button>
        </div>
      )}
    </div>
  );
};

export default HybridChatMessagesContainer;