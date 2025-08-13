import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const App = () => {
    const [message, setMessage] = useState('');
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [sessionHistory, setSessionHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [currentConversationId, setCurrentConversationId] = useState(null);
    const [userId, setUserId] = useState('user3_3chat'); // ניתן לשנות למזהה משתמש ייחודי
    const [lastSavedSession, setLastSavedSession] = useState(null); // שמירת אובייקט השיחה האחרון
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [history]);

    useEffect(() => {
        loadSessionHistory();
    }, [userId]); // נטען היסטוריה בכל שינוי משתמש

    // טוען את היסטוריית השיחות של המשתמש
    const loadSessionHistory = async () => {
        try {
            const res = await axios.get(`/api/chat/conversations/${userId}`);
            if (res.data.success) {
                // נוודא שכל שיחה כוללת גם את התקציר (summary) אם קיים
                const conversationsWithSummary = (res.data.conversations || []).map(conv => {
                    // אם יש תקציר בשדה summary, נוסיף אותו לאובייקט השיחה
                    if (conv.summary) {
                        return { ...conv, ...conv.summary };
                    }
                    return conv;
                });
                setSessionHistory(conversationsWithSummary);
                // הצגת האובייקט המלא של כל ההיסטוריה בלוג
                console.log('[CLIENT] אובייקט היסטוריית שיחות:', conversationsWithSummary);
                setLastSavedSession(conversationsWithSummary);
            }
        } catch (error) {
            console.error('Error loading session history:', error);
        }
    };

    // ממשיך שיחה קיימת ומציג את אובייקט השיחה המלא בלוג
    const continueConversation = async (conversationId) => {
        try {
            // לוג לפני טעינה
            console.log('[CLIENT] ממשיך שיחה:', { userId, conversationId });
            setShowHistory(false);
            setShowSummary(false); // סגירת התקציר בעת מעבר לשיחה אחרת

            const res = await axios.get(`/api/chat/conversation/${userId}/${conversationId}`);
            console.log('[CLIENT] תגובת שרת (המשך שיחה):', res.data);
            if (res.data.success && res.data.conversation) {
                const conversationHistory = [];
                const messages = res.data.conversation.messages || [];

                for (let i = 0; i < messages.length; i += 2) {
                    const userMsg = messages[i];
                    const aiMsg = messages[i + 1];

                    if (userMsg && userMsg.type === 'user') {
                        conversationHistory.push({
                            user: userMsg.content,
                            ai: aiMsg && aiMsg.type === 'agent' ? aiMsg.content : null,
                            agentName: aiMsg && aiMsg.agentName ? aiMsg.agentName : (aiMsg && aiMsg.type === 'agent' ? 'סוכן לא ידוע' : null),
                            timestamp: new Date(userMsg.timestamp),
                            conversationObj: res.data.conversation || null,
                            userMessageObj: userMsg || null,
                            agentMessageObj: aiMsg || null
                        });
                    }
                }

                setHistory(conversationHistory);
                setCurrentConversationId(conversationId);
                // הצגת אובייקט השיחה המלא בלוג
                console.log('[CLIENT] אובייקט שיחה (המשך):', res.data.conversation);
                setLastSavedSession(res.data.conversation);
                console.log(`[CLIENT] מזהה שיחה עודכן (המשך): ${conversationId}`);
            }
        } catch (error) {
            console.error('Error loading conversation for continuation:', error);
            setCurrentConversationId(conversationId);
            setHistory([]);
            setShowHistory(false);
        }
    };

    const startNewConversation = () => {
        setCurrentConversationId(null);
        setHistory([]);
    };

    // שליחת הודעה לסוכן, הצגת שם הסוכן, ושמירת אובייקט השיחה המלא בלוג
    const sendMessage = async () => {
        if (!message.trim()) return;

        setIsLoading(true);
        const userMessage = message;
        setMessage('');

        // לוג לפני שליחה
        console.log('[CLIENT] שולח הודעה:', {
            userId,
            userMessage,
            currentConversationId
        });

        // הצגת הודעת המשתמש מיד עם שליחה, עם אינדיקציה שהסוכן "חושב"
        setHistory(prev => [
            ...prev,
            {
                user: userMessage,
                ai: null, // תשובת הסוכן עדיין לא התקבלה
                agentName: null,
                timestamp: new Date(),
                isThinking: true,
                conversationObj: null,
                userMessageObj: null,
                agentMessageObj: null,
                summaryObj: null,
                profileObj: null,
                saveStateObj: null
            }
        ]);

        try {
            const endpoint = currentConversationId
                ? `/api/chat/continue/${userId}/${currentConversationId}`
                : '/api/chat/send';

            // לוג כתובת API
            console.log('[CLIENT] API endpoint:', endpoint);

            const res = await axios.post(endpoint, { userId, message: userMessage });

            // לוג תגובת שרת
            console.log('[CLIENT] תגובת שרת:', res.data);

            // נניח שהשרת מחזיר גם agentName (listener/investigator/advisor)
            const aiResponse = res.data.response || 'מצטער, לא הצלחתי לעבד את ההודעה';
            const agentName = res.data.agentName || 'סוכן לא ידוע';

            // אם השרת מחזיר מערך הודעות מלא, נבנה את ה-history מחדש (כמו בהמשך שיחה)
            if (res.data.messages && Array.isArray(res.data.messages)) {
                const conversationHistory = [];
                const messages = res.data.messages;
                for (let i = 0; i < messages.length; i += 2) {
                    const userMsg = messages[i];
                    const aiMsg = messages[i + 1];
                    if (userMsg && userMsg.type === 'user') {
                        conversationHistory.push({
                            user: userMsg.content,
                            ai: aiMsg && aiMsg.type === 'agent' ? aiMsg.content : null,
                            agentName: aiMsg && aiMsg.agentName ? aiMsg.agentName : (aiMsg && aiMsg.type === 'agent' ? 'סוכן לא ידוע' : null),
                            timestamp: new Date(userMsg.timestamp),
                            conversationObj: res.data.conversation || null,
                            userMessageObj: userMsg || null,
                            agentMessageObj: aiMsg || null,
                            summaryObj: res.data.summaryObj || res.data.summary || null,
                            profileObj: res.data.profileObj || null,
                            saveStateObj: res.data.saveStateObj || null
                        });
                    }
                }
                setHistory(conversationHistory);
            } else {
                // עדכון ההודעה האחרונה (המשתמש) עם תשובת הסוכן וכל הדיבוג
                setHistory(prev => {
                    const updated = [...prev];
                    // מוצאים את ההודעה האחרונה שהיא isThinking
                    const lastIdx = updated.map(m => m.isThinking).lastIndexOf(true);
                    if (lastIdx !== -1) {
                        updated[lastIdx] = {
                            ...updated[lastIdx],
                            ai: aiResponse,
                            agentName,
                            isThinking: false,
                            conversationObj: res.data.conversation || null,
                            userMessageObj: res.data.userMessageObj || null,
                            agentMessageObj: res.data.agentMessageObj || null,
                            summaryObj: res.data.summaryObj || (res.data.summary) || null,
                            profileObj: res.data.profileObj || null,
                            saveStateObj: res.data.saveStateObj || null
                        };
                    }
                    return updated;
                });
            }

            // עדכון מזהה שיחה
            if (res.data.conversationId) {
                setCurrentConversationId(res.data.conversationId);
                console.log('[CLIENT] מזהה שיחה עודכן:', res.data.conversationId);
            }

            // הצגת אובייקט השיחה המלא בלוג (אם קיים)
            if (res.data.conversation) {
                setLastSavedSession(res.data.conversation);
            }

            loadSessionHistory();
        } catch (error) {
            console.error('Error sending message:', error);
            setHistory(prev => {
                const updated = [...prev];
                // מוצאים את ההודעה האחרונה שהיא isThinking
                const lastIdx = updated.map(m => m.isThinking).lastIndexOf(true);
                if (lastIdx !== -1) {
                    updated[lastIdx] = {
                        ...updated[lastIdx],
                        ai: 'מצטער, אירעה שגיאה. אנא נסה שנית.',
                        agentName: null,
                        isThinking: false
                    };
                }
                return updated;
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('he-IL', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('he-IL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };


    // תקציר שיחה - מצב תצוגה
    const [showSummary, setShowSummary] = useState(false);

    // שליפת התקציר של השיחה הנוכחית (הכי עדכני)
    const getCurrentSummary = () => {
        // אם יש היסטוריה, ניקח את ה-summaryObj האחרון שאינו ריק
        const lastMsgWithSummary = [...history].reverse().find(m => m.summaryObj && Object.keys(m.summaryObj).length > 0);
        if (lastMsgWithSummary && lastMsgWithSummary.summaryObj) {
            return lastMsgWithSummary.summaryObj;
        }
        // אם אין, ננסה מהאובייקט האחרון של השיחה
        if (lastSavedSession && lastSavedSession.summary) {
            return lastSavedSession.summary;
        }
        return null;
    };

    const summaryObj = getCurrentSummary();

    return (
        <div className="app-container">
            <div className="chat-container">
                <header className="chat-header">
                    <div className="header-content">
                        <h1>🧠 מנטלי</h1>
                        <p>הסוכן שלך לתמיכה רגשית</p>
                        {/* שדה לשינוי מזהה משתמש */}
                        <div style={{ margin: '10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <label htmlFor="userIdInput" style={{ fontWeight: 'bold' }}>מזהה משתמש:</label>
                            <input
                                id="userIdInput"
                                type="text"
                                value={userId}
                                onChange={e => setUserId(e.target.value)}
                                style={{ direction: 'ltr', padding: '2px 6px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <button
                            className="history-toggle"
                            onClick={() => {
                                setShowHistory(!showHistory);
                                setShowSummary(false); // סגירת התקציר בעת מעבר להיסטוריה
                            }}
                        >
                            {showHistory ? 'הסתר היסטוריה' : 'הצג היסטוריה'}
                        </button>
                        {currentConversationId && (
                            <button
                                className="new-conversation-btn"
                                onClick={startNewConversation}
                            >
                                שיחה חדשה
                            </button>
                        )}
                        {/* כפתור הצג תקציר שיחה */}
                        {currentConversationId && summaryObj && (
                            <button
                                style={{ marginRight: 8, background: showSummary ? '#e0ffe0' : '#f0f0f0', border: '1px solid #aaa', borderRadius: 6, padding: '4px 12px', fontWeight: 'bold', cursor: 'pointer' }}
                                onClick={() => setShowSummary(s => !s)}
                            >
                                {showSummary ? 'הסתר תקציר שיחה' : 'הצג תקציר שיחה'}
                            </button>
                        )}
                    </div>
                </header>

                {/* תצוגת תקציר שיחה בראש הדף */}
                {showSummary && summaryObj && (
                    <div style={{
                        background: '#fffbe7',
                        border: '2px solid #ffe066',
                        borderRadius: 12,
                        margin: '16px 0 8px 0',
                        padding: '18px 20px',
                        fontSize: '1.08em',
                        color: '#333',
                        boxShadow: '0 2px 8px #ffe06644',
                        direction: 'rtl',
                        textAlign: 'right',
                        lineHeight: 1.7
                    }}>
                        <div style={{ fontWeight: 'bold', fontSize: '1.18em', marginBottom: 6 }}>📝 תקציר שיחה</div>
                        {/* הצגת כל השדות שנשמרים ע"פ generateConversationSummary */}
                        {summaryObj.title && <div><strong>כותרת:</strong> {summaryObj.title}</div>}
                        {summaryObj.mainTopic && <div><strong>נושא מרכזי:</strong> {summaryObj.mainTopic}</div>}
                        {summaryObj.mainEmotions && Array.isArray(summaryObj.mainEmotions) && summaryObj.mainEmotions.length > 0 && (
                            <div><strong>רגשות עיקריים:</strong> {summaryObj.mainEmotions.join(', ')}</div>
                        )}
                        {summaryObj.collectedInfo && <div><strong>מידע שנאסף:</strong> {summaryObj.collectedInfo}</div>}
                        {summaryObj.advice && <div><strong>ייעוץ:</strong> {summaryObj.advice}</div>}
                        {summaryObj.currentStep && <div><strong>שלב שיחה נוכחי:</strong> {summaryObj.currentStep}</div>}
                        {typeof summaryObj.messageCount !== 'undefined' && <div><strong>מספר הודעות:</strong> {summaryObj.messageCount}</div>}
                        {summaryObj.startedAt && <div><strong>תאריך התחלה:</strong> {new Date(summaryObj.startedAt).toLocaleString('he-IL')}</div>}
                        {summaryObj.lastMessageAt && <div><strong>תאריך הודעה אחרונה:</strong> {new Date(summaryObj.lastMessageAt).toLocaleString('he-IL')}</div>}
                        {/* הצגת כל שדה נוסף שלא מוצג */}
                        {Object.keys(summaryObj).filter(k => !['title', 'mainTopic', 'mainEmotions', 'collectedInfo', 'advice', 'currentStep', 'messageCount', 'startedAt', 'lastMessageAt', 'content'].includes(k)).map((key, i) => (
                            <div key={i}><strong>{key}:</strong> {typeof summaryObj[key] === 'object' ? JSON.stringify(summaryObj[key]) : String(summaryObj[key])}</div>
                        ))}
                        {summaryObj.content && <div style={{ marginTop: 10, color: '#444' }}><strong>תקציר:</strong> {summaryObj.content}</div>}
                    </div>
                )}

                {showHistory && (
                    <div className="session-history">
                        <h3>היסטוריית שיחות</h3>
                        {sessionHistory.length > 0 ? (
                            sessionHistory.map((conversation, idx) => (
                                <div
                                    key={idx}
                                    className="session-item clickable"
                                    onClick={() => continueConversation(conversation.id)}
                                >
                                    <div className="session-info">
                                        <span className="session-date">{formatDate(conversation.lastMessage)}</span>
                                        <span className="session-duration">
                                            {conversation.messageCount} הודעות
                                        </span>
                                    </div>
                                    <div className="session-details">
                                        {/* הצגת כותרת השיחה מהתקציר */}
                                        <span className="session-title" style={{ fontWeight: 'bold', color: '#2a7', marginRight: 8 }}>
                                            {conversation.title ? conversation.title : 'שיחה ללא כותרת'}
                                        </span>
                                        <span className="main-emotion">{conversation.emotion || 'לא זוהה'}</span>
                                        {conversation.topics && conversation.topics.length > 0 && (
                                            <div className="topics">
                                                {conversation.topics.join(', ')}
                                            </div>
                                        )}
                                    </div>
                                    <div className="session-hint">
                                        <span>לחץ להמשך השיחה</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="no-history">עדיין אין היסטוריית שיחות</p>
                        )}
                    </div>
                )}

                <div className="chat-messages">
                    {history.length === 0 && (
                        <div className="welcome-message">
                            <h2>שלום! 👋</h2>
                            <p>אני כאן כדי לעזור לך עם הרגשות שלך. איך אתה מרגיש היום?</p>
                        </div>
                    )}

                    {history.map((msg, idx) => (
                        <div key={idx} className="message-group">
                            <div className="message user-message">
                                <div className="message-content">
                                    <span className="message-text">{msg.user}</span>
                                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                                </div>
                                <div className="message-avatar user-avatar">👤</div>
                            </div>

                            {/* תשובת הסוכן */}
                            {msg.ai !== null ? (
                                <div className="message ai-message">
                                    <div className="message-avatar ai-avatar">🧠</div>
                                    <div className="message-content">
                                        {/* שם הסוכן בראש ההודעה */}
                                        <div className="agent-name" style={{ fontWeight: 'bold', color: '#2a7', marginBottom: 2 }}>
                                            {(() => {
                                                const step = msg.agentMessageObj && msg.agentMessageObj.metadata && msg.agentMessageObj.metadata.step;
                                                if (step === 'listener') return 'מקשיב';
                                                if (step === 'investigator') return 'חוקר';
                                                if (step === 'advisor') return 'יועץ';
                                                return 'סוכן לא ידוע';
                                            })()}
                                        </div>
                                        <span className="message-text">{msg.ai}</span>
                                        <span className="message-time">{formatTime(msg.timestamp)}</span>
                                    </div>
                                    {/* הצגת כל האובייקטים שנשמרו/עודכנו במסד הנתונים */}
                                    <div style={{ background: '#f7f7f7', border: '1px solid #eee', margin: '4px 0 0 0', padding: '8px', borderRadius: '8px', fontSize: '0.95em', direction: 'ltr', textAlign: 'left' }}>
                                        {/* תצוגה חמודה של כל האובייקטים */}
                                        {msg.userMessageObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>הודעת משתמש:</strong>
                                                <div>⏰ {msg.userMessageObj.timestamp ? new Date(msg.userMessageObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 {msg.userMessageObj.content}</div>
                                                <div>🎭 רגש: {msg.userMessageObj.metadata?.emotion || msg.userMessageObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.userMessageObj.metadata?.topics || msg.userMessageObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.userMessageObj.metadata?.step || msg.userMessageObj.step || '—'}</div>
                                            </div>
                                        )}
                                        {msg.agentMessageObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>הודעת סוכן:</strong>
                                                <div>⏰ {msg.agentMessageObj.timestamp ? new Date(msg.agentMessageObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 {msg.agentMessageObj.content}</div>
                                                <div>🎭 רגש: {msg.agentMessageObj.metadata?.emotion || msg.agentMessageObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.agentMessageObj.metadata?.topics || msg.agentMessageObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.agentMessageObj.metadata?.step || msg.agentMessageObj.step || '—'}</div>
                                            </div>
                                        )}
                                        {/* {msg.summaryObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>סיכום (summaryObj):</strong>
                                                <div>⏰ {msg.summaryObj.timestamp ? new Date(msg.summaryObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 {msg.summaryObj.content}</div>
                                                <div>🎭 רגש: {msg.summaryObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.summaryObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.summaryObj.step || '—'}</div>
                                            </div>
                                        )} */}
                                        {msg.profileObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>פרופיל (profileObj):</strong>
                                                <div>⏰ {msg.profileObj.timestamp ? new Date(msg.profileObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 {msg.profileObj.content}</div>
                                                <div>🎭 רגש: {msg.profileObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.profileObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.profileObj.step || '—'}</div>
                                            </div>
                                        )}
                                        {msg.saveStateObj && (
                                            <div style={{ marginTop: 4, marginBottom: 2 }}>
                                                <strong>סטייט (saveStateObj):</strong>
                                                <div>⏰ {msg.saveStateObj.timestamp ? new Date(msg.saveStateObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 {msg.saveStateObj.content}</div>
                                                <div>🎭 רגש: {msg.saveStateObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.saveStateObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.saveStateObj.step || '—'}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="message ai-message">
                                    <div className="message-avatar ai-avatar">🧠</div>
                                    <div className="message-content typing">
                                        <div className="typing-indicator">
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>
                {/* הסרת תצוגת debug הכללית - כעת כל הודעה מציגה את הנתונים שלה */}

                <div className="chat-input-container">
                    <div className="input-wrapper">
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="שתף איתי איך אתה מרגיש..."
                            disabled={isLoading}
                            rows="1"
                            className="message-input"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={isLoading || !message.trim()}
                            className="send-button"
                        >
                            {isLoading ? '🔄' : '📤'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default App;