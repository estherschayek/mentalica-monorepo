// //This is the main component that renders the chat container
// import React, { useEffect, useState } from 'react';
// import styles from './style.module.scss';
// import MessagesList from '../MessagesList';
// import ChatActionsRenderer from '../ChatActionsRenderer';
// import Input from '@commonClient/components/Input';
// import Button from '@commonClient/components/Button/Button';
// import useChatStore from '../../stores/chatStore';
// import Swal from 'sweetalert2';

// const ChatMessagesContainer = (flow) => {
//     const { getUserData } = useChatStore();
//     const userData = getUserData();
//     console.log('User Data in ChatMessagesContainer:', userData);

//     //This is the mock flow
//     // const mockFlow = {
//     //     // --- Metadata ---
//     //     id: "mock-flow-001",
//     //     name: "תסריט שיחה לדוגמה",
//     //     description: "זהו מוק שנועד לבדיקת ממשק המטופל.",
//     //     audience: "כללי",
//     //     topic: "בריאות הנפש",
//     //     subTopic: "בדיקת מצב רוח יומית",
//     //     lastUpdated: new Date().toISOString(),
//     //     metadata: {
//     //         createdBy: "system-mock",
//     //         specialty: "טיפול כללי",
//     //         subSpecialty: "CBT",
//     //         createdAt: new Date().toISOString(),
//     //     },

//     //     // --- Actions Array ---
//     //     actions: [
//     //         // Action 1: הודעת המשך
//     //         {
//     //             id: "action-1-continue",
//     //             type: "message",
//     //             content: {
//     //                 content: "בוא נמשיך בשיחה. מה מפריע לך היום?"
//     //             }
//     //         },
//     //         {
//     //             id: "action-1-link",
//     //             type: "link",
//     //             content: {
//     //                 url: "https://www.google.com",
//     //                 text: "קישור לדוגמה",
//     //                 caption: "בקישור הזה תוכל למצוא מידע נוסף על האתגר שלך"
//     //             }
//     //         },
//     //         {
//     //             id: "action-2-fileUpload",
//     //             type: "fileUpload",
//     //             content: {
//     //                 fileName: "קובץ דוגמה.pdf",
//     //                 fileUrl: "https://www.google.com",
//     //                 fileSize: "100KB"
//     //             }
//     //         },
//     //         // Action 2: שאלת בחירה (השלב המורכב)
//     //         {
//     //             id: "action-2-chatGPT",
//     //             type: "chatGPT",
//     //             content: {
//     //                 response: "דברים כאלו בהחלט יכולים להיות מורכבים, אבל אני כאן לצידך",
//     //                 answerType: "text"
//     //             }
//     //         },

//     //         // Action 3: שאלת בחירה (השלב המורכב)
//     //         {
//     //             id: "action-2-choice-mood",
//     //             type: "choice",
//     //             content: {
//     //                 question: "איך אתה מרגיש היום?",
//     //                 options: [
//     //                     { id: "option-good-mood", label: "מצוין" },
//     //                     { id: "option-bad-mood", label: "לא כל כך" }
//     //                 ]
//     //             },
//     //             // --- Branches (הענפים המקוננים) ---
//     //             branches: {
//     //                 // --- ענף א': אם המשתמש בחר "מצוין" ---
//     //                 "option-good-mood": [
//     //                     {
//     //                         id: "branch-good-1-reply",
//     //                         type: "message",
//     //                         content: {
//     //                             content: "נהדר לשמוע! כל הכבוד על ההרגשה הטובה."
//     //                         }
//     //                     },
//     //                     {
//     //                         id: "branch-good-2-open-question",
//     //                         type: "openQuestion",
//     //                         content: {
//     //                             question: "מה הדבר שהכי שימח אותך היום?",
//     //                             answerType: "text"
//     //                         }
//     //                     },
//     //                     {
//     //                         id: "branch-good-3-end",
//     //                         type: "endConversation",
//     //                         content: {
//     //                             endMessage: "תודה על השיתוף, מאחל לך המשך יום נפלא!",
//     //                             isEndAction: true,
//     //                             timestamp: new Date().toISOString()
//     //                         }
//     //                     }
//     //                 ],
//     //                 // --- ענף ב': אם המשתמש בחר "לא כל כך" ---
//     //                 "option-bad-mood": [
//     //                     {
//     //                         id: "branch-bad-1-reply",
//     //                         type: "message",
//     //                         content: {
//     //                             content: "אני מצטער לשמוע. זה בסדר גמור להרגיש ככה לפעמים."
//     //                         }
//     //                     },
//     //                     {
//     //                         id: "branch-bad-2-image",
//     //                         type: "image",
//     //                         content: {
//     //                             url: "https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg",
//     //                             alt: "יער רגוע עם ערפל",
//     //                             caption: "אולי תמונה של טבע תעזור לך להרגיש קצת יותר רגוע."
//     //                         }
//     //                     },
//     //                     {
//     //                         id: "branch-bad-3-end",
//     //                         type: "endConversation",
//     //                         content: {
//     //                             endMessage: "מקווה שתרגיש טוב יותר בקרוב. זכור שאנחנו כאן אם תצטרך.",
//     //                             isEndAction: true,
//     //                             timestamp: new Date().toISOString()
//     //                         }
//     //                     }
//     //                 ]
//     //             }
//     //         }
//     //     ]
//     // };
//     //This is the state of the chat
//     const [message, setMessage] = useState('');
//     const [currentIndex, setCurrentIndex] = useState(0);
//     const [currentActions, setCurrentActions] = useState([]);
//     const [chatHistory, setChatHistory] = useState([]);
//     //cheks if the bot is waiting for the user's response
//     const [isAwaitingUserResponse, setIsAwaitingUserResponse] = useState(false);
//     //check if the conversation has ended
//     const [isConversationEnded, setIsConversationEnded] = useState(false);

//     // Function to create welcome message action
//     const  createWelcomeMessage = async () => {
//         await Swal.fire({
//             icon: '🧠',
//             title: `היי ${userData.fullName || 'חבר/ה'}`,
//             text: ` ברוך הבא לצ'אט! אני שמחה שפנית אליי בנושא ${userData.selectedTopic || 'האתגר שלך'}. בוא נתחיל. מה מפריע לך היום?`,
//             confirmButtonText: 'המשך',
//             confirmButtonColor: '#667eea',
//           });
//     };

//     // Function to create complete flow with welcome message
//     const createCompleteFlow = () => {
//         const welcomeMessage = createWelcomeMessage();
//         return [welcomeMessage, ...mockFlow.actions];
//     };

//     // Initialize actions with welcome message
//     useEffect(() => {
//         if(flow){
//              createWelcomeMessage();
//             //  setCurrentActions([message, ...flow.actions]);
//         }
//         // const completeFlow = createCompleteFlow();
        
//     }, [flow, userData.username, userData.selectedTopic]);

//     // Check if conversation has ended
//     useEffect(() => {
//         const currentAction = currentActions[currentIndex];
//         if (currentAction && currentAction.type === 'endConversation') {
//             setIsConversationEnded(true);
//         }
//     }, [currentIndex, currentActions]);

//     // Function to extract the right message text based on action type
//     //TODO Insteadof this method, consider to using a more generic
//     // //method for whole actions, also in the flow-builder.
//     //maybe -choose a generic key to all action conent types.
//     // Don't forget to match this structure, and any other chat structure, to the flow-builder-db structure.
    
//     const getMessageForHistory = (action) => {
//         switch (action.type) {
//             case 'message':
//                 return action.content.content;
//             case 'choice':
//                 return action.content.question;
//             case 'openQuestion':
//                 return action.content.question;
//             case 'fileUpload':
//                 return `📁 ${action.content.fileName || 'קובץ'}`;
//             case 'image':
//                 // For images, return special object that MessagesList will recognize
//                 return {
//                     type: 'image',
//                     url: action.content.url,
//                     caption: action.content.caption
//                 };
//             case 'link':
//                 return `🔗 ${action.content.text || action.content.url}`;
//             case 'chatGPT':
//                 return action.content.response;
//             case 'endConversation':
//                 return action.content.endMessage;
//             default:
//                 return action.content.content || action.content.question || 'הודעה';
//         }
//     };
//     //This is the main function that takes the user's response
//     const handleStep = (response) => {
//         //the action that the user answered right now
//         const actionThatWasAnswered = currentActions[currentIndex];

//         //the bot message
//         const botMessage = {
//             id: actionThatWasAnswered.id,
//             message: getMessageForHistory(actionThatWasAnswered),
//             sender: 'bot'
//         };

//         //the user message
//         const userMessage = {
//             id: `user-${Date.now()}`,
//             message: response.label,
//             sender: 'user'
//         };

//         //add the bot and user messages to the chat history
//         setChatHistory(prev => [...prev, botMessage, userMessage]);

//         //if the action is a choice, we need to check which branch the user chose
//         if (actionThatWasAnswered.type === 'choice') {
//             const chosenBranch = actionThatWasAnswered.branches[response.value];
//             if (chosenBranch) {
//                 setCurrentActions(chosenBranch);
//                 setCurrentIndex(0);
//             }
//         } else {
//             setCurrentIndex(prevIndex => prevIndex + 1);
//         }
//     };

//     // Check if current action needs input
//     const shouldShowInput = () => {
//         if (!currentActions[currentIndex]) return false;
//         if (isConversationEnded) return false;

//         const currentAction = currentActions[currentIndex];

//         // Actions that don't need input
//         const noInputActions = ['choice', 'endConversation'];

//         return !noInputActions.includes(currentAction.type);
//     };

//     return <div className={styles.chatContainer}>
//         <MessagesList messages={chatHistory} />
//         <ChatActionsRenderer action={currentActions[currentIndex]} onResponse={handleStep} />

//         {/* Show input only when needed */}
//         {shouldShowInput() && (
//             <div className={styles.inputContainer}>
//                 <Input
//                     value={message || ''}
//                     onChange={(name, value) => setMessage(value || '')}
//                     onKeyDown={(e) => {
//                         if (e.key === 'Enter' && message && message.trim()) {
//                             handleStep({ label: message, value: message });
//                             setMessage('');
//                         }
//                     }}
//                     placeholder="הקלד תשובה"
//                 />
//                 <Button className={styles.sendButton} variant="primary" onClick={() => {
//                     if (message && message.trim()) {
//                         handleStep({ label: message, value: message });
//                         setMessage('');
//                     }
//                 }}>
//                     שלח
//                 </Button>
//             </div>
//         )}

//         {/* Show conversation ended message */}
//         {isConversationEnded && (
//             <div className={styles.conversationEnded}>
//                 השיחה הסתיימה
//             </div>
//         )}
//     </div>
// };

// export default ChatMessagesContainer;

import React, { useState } from "react";
import styles from "./style.module.scss";
import MessagesList from "../MessagesList";
import Input from "@commonClient/components/Input";
import Button from "@commonClient/components/Button/Button";
import { sendMessage, getAIResponse } from "../../api/chatApi";
import { initAuth, generateUUID, sendUUIDByEmail, loginWithUUID, completeProfile, updateProfile } from "../api/authApi";

const ChatMessagesContainer = ({ chatId, userId }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const onSend = async () => {
    const text = message.trim();
    if (!text || !userId || !chatId) return;

    setMessages((prev) => [...prev, { sender: "user", message: text, id: `u-${Date.now()}` }]);
    setMessage("");

    try {
      setLoading(true);

      // 1) שמירת הודעת המשתמש בשרת
      await sendMessage({ chatId, message: text });

      // 2) קבלת תשובת AI + שמירה בצ'אט בשרת
      const ai = await getAIResponse({ chatId, message: text, context: null });

      const botText = ai?.response || "קיבלתי, תודה. אפשר להמשיך.";

      setMessages((prev) => [...prev, { sender: "bot", message: botText, id: `b-${Date.now()}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.chatContainer}>
      <MessagesList messages={messages} />

      <div className={styles.inputContainer}>
        <Input
          value={message}
          onChange={(name, value) => setMessage(value || "")}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSend();
          }}
          placeholder={loading ? "שולח..." : "הקלד/י הודעה"}
        />
        <Button
          className={styles.sendButton}
          variant="primary"
          onClick={onSend}
          disabled={loading || !message.trim()}
        >
          שלח
        </Button>
      </div>
    </div>
  );
};

export default ChatMessagesContainer;
