//This is the main component that renders the chat container
import React, { useEffect } from 'react';
import styles from './style.module.scss';
import { useState } from 'react';
import MessagesList from '../MessagesList';
import ChatActionsRenderer from '../ChatActionsRenderer';
import Input from '../Input';
import Button from '../Button/Button';

const ChatMessagesContainer = () => {

    //This is the mock flow
    const mockFlow = {
        // --- Metadata ---
        id: "mock-flow-001",
        name: "תסריט שיחה לדוגמה",
        description: "זהו מוק שנועד לבדיקת ממשק המטופל.",
        audience: "כללי",
        topic: "בריאות הנפש",
        subTopic: "בדיקת מצב רוח יומית",
        lastUpdated: new Date().toISOString(),
        metadata: {
            createdBy: "system-mock",
            specialty: "טיפול כללי",
            subSpecialty: "CBT",
            createdAt: new Date().toISOString(),
        },

        // --- Actions Array ---
        actions: [
            // Action 1: הודעת פתיחה
            {
                id: "action-1-welcome",
                type: "message",
                content: {
                    content: "היי, ברוך הבא לצ'אט. בוא נתחיל."
                }
            },
            // Action 2: שאלת בחירה (השלב המורכב)
            {
                id: "action-2-choice-mood",
                type: "choice",
                content: {
                    question: "איך אתה מרגיש היום?",
                    options: [
                        { id: "option-good-mood", label: "מצוין" },
                        { id: "option-bad-mood", label: "לא כל כך" }
                    ]
                },
                // --- Branches (הענפים המקוננים) ---
                branches: {
                    // --- ענף א': אם המשתמש בחר "מצוין" ---
                    "option-good-mood": [
                        {
                            id: "branch-good-1-reply",
                            type: "message",
                            content: {
                                content: "נהדר לשמוע! כל הכבוד על ההרגשה הטובה."
                            }
                        },
                        {
                            id: "branch-good-2-open-question",
                            type: "openQuestion",
                            content: {
                                question: "מה הדבר שהכי שימח אותך היום?",
                                answerType: "text"
                            }
                        },
                        {
                            id: "branch-good-3-end",
                            type: "endConversation",
                            content: {
                                endMessage: "תודה על השיתוף, מאחל לך המשך יום נפלא!",
                                isEndAction: true,
                                timestamp: new Date().toISOString()
                            }
                        }
                    ],
                    // --- ענף ב': אם המשתמש בחר "לא כל כך" ---
                    "option-bad-mood": [
                        {
                            id: "branch-bad-1-reply",
                            type: "message",
                            content: {
                                content: "אני מצטער לשמוע. זה בסדר גמור להרגיש ככה לפעמים."
                            }
                        },
                        {
                            id: "branch-bad-2-image",
                            type: "image",
                            content: {
                                url: "https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg",
                                alt: "יער רגוע עם ערפל",
                                caption: "אולי תמונה של טבע תעזור לך להרגיש קצת יותר רגוע."
                            }
                        },
                        {
                            id: "branch-bad-3-end",
                            type: "endConversation",
                            content: {
                                endMessage: "מקווה שתרגיש טוב יותר בקרוב. זכור שאנחנו כאן אם תצטרך.",
                                isEndAction: true,
                                timestamp: new Date().toISOString()
                            }
                        }
                    ]
                }
            }
        ]
    };
    //This is the state of the chat
    const [message, setMessage] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentActions, setCurrentActions] = useState(mockFlow.actions);
    const [chatHistory, setChatHistory] = useState([]);
    //cheks if the bot is waiting for the user's response
    const [isAwaitingUserResponse, setIsAwaitingUserResponse] = useState(false);
    //This is the main function that takes the user's response
    const handleStep = (response) => {
        //the action that the user answered right now
        const actionThatWasAnswered = currentActions[currentIndex];

        //the bot message
        const botMessage = {
            id: actionThatWasAnswered.id,
            message: actionThatWasAnswered.content.question || actionThatWasAnswered.content.content,
            sender: 'bot'
        };

        //the user message
        const userMessage = {
            id: `user-${Date.now()}`,
            message: response.label,
            sender: 'user'
        };

        //add the bot and user messages to the chat history
        setChatHistory(prev => [...prev, botMessage, userMessage]);

        //if the action is a choice, we need to check which branch the user chose
        if (actionThatWasAnswered.type === 'choice') {
            const chosenBranch = actionThatWasAnswered.branches[response.value];
            if (chosenBranch) {
                setCurrentActions(chosenBranch);
                setCurrentIndex(0);
            }
        } else {
            setCurrentIndex(prevIndex => prevIndex + 1);
        }
    };

    // Check if current action needs input
    const shouldShowInput = () => {
        if (!currentActions[currentIndex]) return false;

        const currentAction = currentActions[currentIndex];

        // Actions that don't need input
        const noInputActions = ['choice', 'endConversation'];

        return !noInputActions.includes(currentAction.type);
    };

    return <div className={styles.chatContainer}>
        <MessagesList messages={chatHistory} />
        <ChatActionsRenderer action={currentActions[currentIndex]} onResponse={handleStep} />

        {/* Show input only when needed */}
        {shouldShowInput() && (
            <div className={styles.inputContainer}>
                <Input
                    value={message || ''}
                    onChange={(name, value) => setMessage(value || '')}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && message && message.trim()) {
                            handleStep({ label: message, value: message });
                            setMessage('');
                        }
                    }}
                    placeholder="הקלד הודעה כאן"
                />
                <Button className={styles.sendButton} variant="primary" onClick={() => {
                    if (message && message.trim()) {
                        handleStep({ label: message, value: message });
                        setMessage('');
                    }
                }}>
                    שלח
                </Button>
            </div>
        )}
    </div>
};

export default ChatMessagesContainer;