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
    const [agentDecisions, setAgentDecisions] = useState([]); // החלטות הסוכן המתאם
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

    // טוען החלטות הסוכן עבור שיחה נוכחית
    const loadAgentDecisions = async (conversationId) => {
        if (!conversationId) {
            setAgentDecisions([]);
            return;
        }

        try {
            const res = await axios.get(`/api/chat/agent-decisions/conversation/${conversationId}`);
            if (res.data.success) {
                // תמיכה גם במבנה ישן וגם חדש
                const decisionsArr = res.data.decisions || res.data.data?.decisions || [];
                setAgentDecisions(decisionsArr);
                console.log('[CLIENT] החלטות סוכן נטענו:', decisionsArr);
            }
        } catch (error) {
            console.error('Error loading agent decisions:', error);
            setAgentDecisions([]);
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

                // טעינת החלטות הסוכן עבור השיחה
                loadAgentDecisions(conversationId);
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
        setAgentDecisions([]); // איפוס החלטות הסוכן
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
                : `/api/chat/send`;

            // לוג כתובת API
            console.log('[CLIENT] API endpoint:', endpoint);

            // שליחת ההודעה לשרת
            const res = await axios.post(endpoint, { userId, message: userMessage });
            // לוג תגובת שרת
            if (res.data.success) {
                console.log('[CLIENT] תגובת שרת:', res.data);
            }
            else {
                console.error('Error connecting to server:', err.message);
            }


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

                // טעינת החלטות הסוכן המעודכנות
                loadAgentDecisions(res.data.conversationId);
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

    // פונקציה לקבלת צבע בהתאם להחלטת הסוכן
    const getDecisionColor = (decision) => {
        switch (decision) {
            case 'listener': return '#4CAF50'; // ירוק - הקשבה
            case 'investigator': return '#FF9800'; // כתום - חקירה
            case 'advisor': return '#2196F3'; // כחול - ייעוץ
            default: return '#666';
        }
    };

    // פונקציה לתרגום החלטה לעברית
    const translateDecision = (decision) => {
        switch (decision) {
            case 'listener': return 'מקשיב';
            case 'investigator': return 'חוקר';
            case 'advisor': return 'יועץ';
            default: return decision;
        }
    };

    // פונקציה לקבלת החלטת הסוכן עבור הודעה ספציפית
    const getDecisionForMessage = (messageIndex) => {
        return agentDecisions.find(decision => decision.messageIndex === messageIndex -1 );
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

    console.log('history:', history);
    console.log('agentDecisions:', agentDecisions);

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
                        <div style={{ fontWeight: 'bold', fontSize: '1.3em', marginBottom: 16, color: '#2a7', borderBottom: '2px solid #ffe066', paddingBottom: 8 }}>📝 תקציר שיחה</div>

                        {/* מידע כללי על השיחה */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontWeight: 'bold', fontSize: '1.1em', color: '#555', marginBottom: 8 }}>📋 מידע כללי</div>
                            {summaryObj.title && <div style={{ marginBottom: 4 }}><strong>כותרת:</strong> {summaryObj.title}</div>}
                            {summaryObj.mainTopic && <div style={{ marginBottom: 4 }}><strong>נושא מרכזי:</strong> {summaryObj.mainTopic}</div>}
                            {summaryObj.mainEmotions && Array.isArray(summaryObj.mainEmotions) && summaryObj.mainEmotions.length > 0 && (
                                <div style={{ marginBottom: 4 }}><strong>רגשות עיקריים:</strong> {summaryObj.mainEmotions.join(', ')}</div>
                            )}
                            {summaryObj.currentStep && <div style={{ marginBottom: 4 }}><strong>שלב שיחה נוכחי:</strong> {summaryObj.currentStep}</div>}
                            {typeof summaryObj.messageCount !== 'undefined' && <div style={{ marginBottom: 4 }}><strong>מספר הודעות:</strong> {summaryObj.messageCount}</div>}
                        </div>

                        {/* מידע שנאסף וייעוץ */}
                        {(summaryObj.collectedInfo || summaryObj.advice) && (
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1em', color: '#555', marginBottom: 8 }}>💡 תובנות ויעוץ</div>
                                {summaryObj.collectedInfo && <div style={{ marginBottom: 8, padding: '8px', background: '#f0f8ff', borderRadius: 6, borderRight: '4px solid #4a9eff' }}><strong>מידע שנאסף:</strong> {summaryObj.collectedInfo}</div>}
                                {summaryObj.advice && <div style={{ marginBottom: 4, padding: '8px', background: '#f0fff0', borderRadius: 6, borderRight: '4px solid #32cd32' }}><strong>ייעוץ שניתן:</strong> {summaryObj.advice}</div>}
                            </div>
                        )}

                        {/* רקע על הבעיה הספציפית */}
                        {summaryObj.currentIssue && Object.keys(summaryObj.currentIssue).some(key => summaryObj.currentIssue[key] && (Array.isArray(summaryObj.currentIssue[key]) ? summaryObj.currentIssue[key].length > 0 : true)) && (
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1em', color: '#555', marginBottom: 8 }}>🎯 רקע על הבעיה הספציפית</div>
                                <div style={{ padding: '12px', background: '#fff5f5', borderRadius: 8, border: '1px solid #ffcccb' }}>
                                    {summaryObj.currentIssue.primaryProblem && <div style={{ marginBottom: 6 }}><strong>הבעיה העיקרית:</strong> {summaryObj.currentIssue.primaryProblem}</div>}
                                    {summaryObj.currentIssue.problemDuration && <div style={{ marginBottom: 6 }}><strong>משך הבעיה:</strong> {summaryObj.currentIssue.problemDuration}</div>}
                                    {summaryObj.currentIssue.severity && <div style={{ marginBottom: 6 }}><strong>רמת חומרה:</strong> {summaryObj.currentIssue.severity}/10</div>}
                                    {summaryObj.currentIssue.triggers && Array.isArray(summaryObj.currentIssue.triggers) && summaryObj.currentIssue.triggers.length > 0 && (
                                        <div style={{ marginBottom: 6 }}><strong>טריגרים:</strong> {summaryObj.currentIssue.triggers.join(', ')}</div>
                                    )}
                                    {summaryObj.currentIssue.copingStrategies && Array.isArray(summaryObj.currentIssue.copingStrategies) && summaryObj.currentIssue.copingStrategies.length > 0 && (
                                        <div style={{ marginBottom: 6 }}><strong>אסטרטגיות התמודדות:</strong> {summaryObj.currentIssue.copingStrategies.join(', ')}</div>
                                    )}
                                    {summaryObj.currentIssue.previousTreatments && Array.isArray(summaryObj.currentIssue.previousTreatments) && summaryObj.currentIssue.previousTreatments.length > 0 && (
                                        <div style={{ marginBottom: 6 }}><strong>טיפולים קודמים:</strong> {summaryObj.currentIssue.previousTreatments.join(', ')}</div>
                                    )}
                                    {summaryObj.currentIssue.goals && Array.isArray(summaryObj.currentIssue.goals) && summaryObj.currentIssue.goals.length > 0 && (
                                        <div style={{ marginBottom: 6 }}><strong>מטרות:</strong> {summaryObj.currentIssue.goals.join(', ')}</div>
                                    )}
                                    {summaryObj.currentIssue.sessionBackground && <div style={{ marginBottom: 6 }}><strong>רקע לשיחה:</strong> {summaryObj.currentIssue.sessionBackground}</div>}
                                </div>
                            </div>
                        )}

                        {/* פרטים טכניים */}
                        <div style={{ marginTop: 16, fontSize: '0.95em', color: '#666', borderTop: '1px solid #ddd', paddingTop: 12 }}>
                            <div style={{ fontWeight: 'bold', marginBottom: 6 }}>📊 פרטים טכניים</div>
                            {summaryObj.startedAt && <div style={{ marginBottom: 2 }}><strong>תחילת שיחה:</strong> {new Date(summaryObj.startedAt).toLocaleString('he-IL')}</div>}
                            {summaryObj.lastMessageAt && <div style={{ marginBottom: 2 }}><strong>הודעה אחרונה:</strong> {new Date(summaryObj.lastMessageAt).toLocaleString('he-IL')}</div>}
                        </div>

                        {/* שדות נוספים שלא מוצגים במפורש - רק עם תוכן משמעותי */}
                        {(() => {
                            const hiddenFields = ['title', 'mainTopic', 'mainEmotions', 'collectedInfo', 'advice', 'currentStep', 'messageCount', 'startedAt', 'lastMessageAt', 'currentIssue', 'content'];
                            const technicalFields = ['lastInteraction', 'lastSaved', 'sessionActive'];

                            const meaningfulFields = Object.keys(summaryObj).filter(k => {
                                // לא מציג שדות שכבר מוצגים או שדות טכניים
                                if (hiddenFields.includes(k) || technicalFields.includes(k)) return false;

                                const value = summaryObj[k];
                                // מציג רק אם יש תוכן משמעותי
                                if (value === null || value === undefined || value === '') return false;
                                if (Array.isArray(value) && value.length === 0) return false;
                                return true;
                            });

                            return meaningfulFields.length > 0 ? (
                                <div style={{ marginTop: 16, fontSize: '0.9em', color: '#777', borderTop: '1px solid #eee', paddingTop: 8 }}>
                                    <div style={{ fontWeight: 'bold', marginBottom: 6 }}>🔍 מידע נוסף</div>
                                    {meaningfulFields.map((key, i) => {
                                        let displayValue = summaryObj[key];
                                        let displayName = key;

                                        // תרגום שמות שדות לעברית
                                        if (key === 'dominantEmotion') displayName = 'רגש דומיננטי';
                                        else if (key === 'mainTopics') displayName = 'נושאים עיקריים';
                                        else if (key === 'keyInsights') displayName = 'תובנות מפתח';

                                        if (typeof displayValue === 'object') {
                                            displayValue = Array.isArray(displayValue) ? displayValue.join(', ') : JSON.stringify(displayValue);
                                        }

                                        return (
                                            <div key={i} style={{ marginBottom: 2 }}>
                                                <strong>{displayName}:</strong> {String(displayValue)}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : null;
                        })()}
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
                                    onClick={() => continueConversation(conversation.conversationId)}
                                >
                                    <div className="session-info">
                                        <span className="session-date">{formatDate(conversation.lastAccessedAt)}</span>
                                        <span className="session-duration">
                                            {conversation.summary?.messageCount || 0} הודעות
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

                    {history.map((msg, idx) => {
                        const agentDecision = getDecisionForMessage(idx);
                        return (
                            <div key={idx} className="message-group">
                                {/* הצגת החלטת הסוכן המתאם */}
                                {agentDecision && (
                                    <div style={{
                                        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                                        border: `2px solid ${getDecisionColor(agentDecision.decision)}`,
                                        borderRadius: '12px',
                                        padding: '12px',
                                        margin: '8px 0 4px 0',
                                        fontSize: '0.85em',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            marginBottom: '8px',
                                            fontWeight: 'bold',
                                            color: getDecisionColor(agentDecision.decision)
                                        }}>
                                            <span style={{ fontSize: '1.2em', marginRight: '8px' }}>🤖</span>
                                            <span>החלטת הסוכן המתאם: {translateDecision(agentDecision.decision)}</span>
                                            <span style={{
                                                marginRight: '8px',
                                                background: getDecisionColor(agentDecision.decision),
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.8em'
                                            }}>
                                                ביטחון: {Math.round((agentDecision.confidence || 0) * 100)}%
                                            </span>
                                        </div>

                                        {/* נימוק ההחלטה */}
                                        <div style={{
                                            background: 'rgba(255,255,255,0.7)',
                                            padding: '8px',
                                            borderRadius: '6px',
                                            marginBottom: '8px',
                                            fontStyle: 'italic'
                                        }}>
                                            <strong>נימוק:</strong> {agentDecision.reasoning}
                                        </div>

                                        {/* קריטריונים למעבר */}
                                        {agentDecision.criteriaAnalysis && (
                                            <div style={{ fontSize: '0.8em', color: '#666' }}>
                                                <strong>קריטריונים ({agentDecision.criteriaCount}/5):</strong>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                                                    <span style={{ background: agentDecision.criteriaAnalysis.emotionalDisclosure ? '#d4edda' : '#f8d7da', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75em' }}>
                                                        {agentDecision.criteriaAnalysis.emotionalDisclosure ? '✅' : '❌'} רגש
                                                    </span>
                                                    <span style={{ background: agentDecision.criteriaAnalysis.eventOrContext ? '#d4edda' : '#f8d7da', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75em' }}>
                                                        {agentDecision.criteriaAnalysis.eventOrContext ? '✅' : '❌'} אירוע
                                                    </span>
                                                    <span style={{ background: agentDecision.criteriaAnalysis.opennessScore ? '#d4edda' : '#f8d7da', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75em' }}>
                                                        {agentDecision.criteriaAnalysis.opennessScore ? '✅' : '❌'} פתיחות
                                                    </span>
                                                    <span style={{ background: agentDecision.criteriaAnalysis.readinessForGuidance ? '#d4edda' : '#f8d7da', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75em' }}>
                                                        {agentDecision.criteriaAnalysis.readinessForGuidance ? '✅' : '❌'} מוכנות
                                                    </span>
                                                    <span style={{ background: agentDecision.criteriaAnalysis.silenceOrExhaustion ? '#d4edda' : '#f8d7da', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75em' }}>
                                                        {agentDecision.criteriaAnalysis.silenceOrExhaustion ? '✅' : '❌'} מיצוי
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* מעבר שלב */}
                                        {agentDecision.stepTransition && agentDecision.stepTransition !== 'stay' && (
                                            <div style={{
                                                marginTop: '6px',
                                                fontSize: '0.8em',
                                                color: agentDecision.stepTransition === 'forward' ? '#28a745' : '#dc3545',
                                                fontWeight: 'bold'
                                            }}>
                                                {agentDecision.stepTransition === 'forward' ? '⬆️ התקדמות' : '⬇️ חזרה אחורה'}
                                                {agentDecision.previousStep && ` מ${translateDecision(agentDecision.previousStep)}`}
                                            </div>
                                        )}
                                    </div>
                                )}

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

                                {/* הצגת כל האובייקטים שנשמרו/עודכנו במסד הנתונים - מתחת להודעות */}
                                {msg.ai !== null && (
                                    <div style={{ background: '#f7f7f7', border: '1px solid #eee', margin: '8px 0 16px 0', padding: '12px', borderRadius: '8px', fontSize: '0.9em', direction: 'ltr', textAlign: 'left', width: '100%' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: 8, color: '#666' }}>📊 מטא-דאטה של ההודעה:</div>
                                        {/* תצוגה חמודה של כל האובייקטים */}
                                        {msg.userMessageObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>הודעת משתמש:</strong>
                                                <div>⏰ {msg.userMessageObj.timestamp ? new Date(msg.userMessageObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 תוכן: {msg.userMessageObj.content || '—'}</div>
                                                <div>🎭 רגש: {msg.userMessageObj.metadata?.emotion || msg.userMessageObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.userMessageObj.metadata?.topics || msg.userMessageObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.userMessageObj.metadata?.step || msg.userMessageObj.step || '—'}</div>
                                            </div>
                                        )}
                                        {msg.agentMessageObj && (
                                            <div style={{ marginTop: 4, marginBottom: 6 }}>
                                                <strong>הודעת סוכן:</strong>
                                                <div>⏰ {msg.agentMessageObj.timestamp ? new Date(msg.agentMessageObj.timestamp).toLocaleString('he-IL') : '—'}</div>
                                                <div>📝 תוכן: {msg.agentMessageObj.content || '—'}</div>
                                                <div>🎭 רגש: {msg.agentMessageObj.metadata?.emotion || msg.agentMessageObj.emotion || '—'}</div>
                                                <div>🏷️ נושאים: {(msg.agentMessageObj.metadata?.topics || msg.agentMessageObj.topics || []).join(', ') || '—'}</div>
                                                <div>🧑‍💼 שלב: {msg.agentMessageObj.metadata?.step || msg.agentMessageObj.step || '—'}</div>
                                            </div>
                                        )}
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
                                )}
                            </div>
                        );
                    })}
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