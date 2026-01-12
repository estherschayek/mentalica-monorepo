import axios from 'axios';
import React, { useState } from 'react';
import './PromptForm.css';

const PromptForm = ({ history, userId, summary, conversationId, currentInput, onSend, onClose }) => {
    const [loading, setLoading] = useState(false);
    const emotionToSend = summary?.dominantEmotion || "כללי";
    const handleSmartGenerate = async () => {
        try {
            setLoading(true);

            const safeHistory = history || [];

            const recentHistoryText = safeHistory.slice(-3).map(turn => {
            let textBlock = "";
            
            // 1. הוספת צד המטופל (אם קיים)
            if (turn.user) {
                textBlock += `[מטופל]: ${turn.user}\n`;
            }
            
            // 2. הוספת צד המטפל (אם קיים)
            if (turn.ai) {
                textBlock += `[מטפל]: ${turn.ai}`;
            }
            
            return textBlock;
        }).join('\n'); 
        
        console.log("📜 ההיסטוריה שנשלחת לשרת:", recentHistoryText);

            const lastMessages = (history || [])
                .slice(-20)
                .map(msg => ({
                    role: msg.role || (msg.user ? 'user' : 'agent'), 
                    content: msg.content || msg.text || "" 
                }));

            const payload = {
                userId,
                conversationId,
                flowRouteName: "נתב שיחה בנושא בריאות הנפש",
                clientData: {
                    userAnswer: currentInput || "",
                    recentHistoryText: recentHistoryText,
                    messages: lastMessages,
                    emotionPattern: emotionToSend,
                    summary: summary || "",
                },
                
                
            };

            // 2. קבלת הפרומפט מהשרת
            const response = await axios.post('/api/chat/prompts/generate-full', payload);

            if (response.data.success) {
                const fullSmartPrompt = response.data.prompt;

                onSend({
                    mode: 'smart-prompt',        
                    promptForAI: fullSmartPrompt, // זה הולך למוח של ה-AI
                    textForDB: currentInput || "" // זה הולך לתצוגה ולשמירה בהיסטוריה
                });

                onClose();
            }
        } catch (error) {
            console.error("Error:", error);
            alert("שגיאה ביצירת תגובה חכמה");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="smart-prompt-wrapper" style={{/*...*/ }}>
            <button onClick={handleSmartGenerate} disabled={loading}>
                {loading ? 'מייצר...' : '✨ צור תגובה חכמה'}
            </button>
        </div>
    );
};

export default PromptForm;