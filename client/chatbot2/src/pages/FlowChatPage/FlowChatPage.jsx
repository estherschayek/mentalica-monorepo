import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import "../../styles/chatbot-ui.css";
import useChatStore from "../../stores/chatStore";
import { useWebSocketFlow } from "../../hooks/useWebSocketFlow";
import logo from '@commonClient/assets/logo.svg';

import {
  startConversation,
  initFlow,
  getNextAction,
  answerAction,
  flowMatch,
  updateChatStatus,
} from "../../api/chatApi";

import ChatHistory from "../../components/ChatHistory/ChatHistory";

const API_ROOT = import.meta.env.VITE_CHATBOT_API_URL || "http://localhost:3004";

const FlowChatPage = ({userId, topic, gender, birthYear, subTopic}) => {
 
  // ====== מצב 2: עם פתיחת שיחה (אם כן עובד לך) ======
  
  // Note: userId, topic, gender, birthYear, subTopic are already available from props
  // const FLOW_ID = "693aa5e619a044eb6a1ecc93"; // זה _id של ה-flow (ObjectId)
  const [chatId, setChatId] = useState(null);
  const[ flowId,setFlowId] = useState(null);
  const [currentAction, setCurrentAction] = useState(null);
  const [messages, setMessages] = useState([]); // {id, role, kind, text, meta?}
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0); // For refreshing chat history
  const [isReadOnly, setIsReadOnly] = useState(false); // For ended chats (read-only mode)
  const [showHistoryMobile, setShowHistoryMobile] = useState(false); // Mobile history toggle

  // Get UUID from store for WebSocket connection
  const { getUserData } = useChatStore();
  const userData = getUserData();
  const uuid = userData?.uuid || localStorage.getItem("mentalica_uuid") || null;

  // WebSocket integration for real-time features
  const {
    isConnected: wsConnected,
    isConnecting: wsConnecting,
    typing: wsTyping,
    flowUpdate,
    error: wsError,
    sendFlowAction,
    sendFlowAnswer,
    requestNextAction,
    sendTyping,
  } = useWebSocketFlow(chatId, userId, uuid, !!chatId && !!userId && !!uuid);

  const bootedRef = useRef(false);
  const listRef = useRef(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (!listRef.current) return;
      listRef.current.scrollTop = listRef.current.scrollHeight;
    });
  };
  useEffect(scrollToBottom, [messages, loading]);

  const textFromAction = (action) => {
    const c = action?.content || {};
    return (
      c.text ||
      c.question ||
      c.content ||
      c.caption ||
      c.title ||
      c.message ||
      ""
    );
  };

  const optionsFromAction = (action) => {
    const c = action?.content || {};
    return Array.isArray(c.options) ? c.options : [];
  };

  const pushBot = (text, meta = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "bot",
        kind: "text",
        text,
        meta,
      },
    ]);
  };

  const pushUser = (text, meta = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        kind: "text",
        text,
        meta,
      },
    ]);
  };

  const matchFlow = useCallback(async () => {
    if (!topic) {
      console.warn("⚠️ Cannot match flow: topic is required");
      return;
    }
    
    try {
      setLoading(true);
      // Call the imported flowMatch function with bestMatch: true to get single best flow
      const flowMatchRes = await flowMatch({ 
        topic, 
        subTopic, 
        birthYear, 
        gender,
        bestMatch: true 
      });
      
      if (!flowMatchRes?.success) {
        throw new Error(flowMatchRes?.error || flowMatchRes?.message || "flowMatch failed");
      }
      
      // The response structure is { success: true, data: flowObject, count: 1 }
      const matchedFlow = flowMatchRes.data;
      if (matchedFlow && matchedFlow._id) {
        setFlowId(matchedFlow._id);
        console.log("✅ Flow matched:", matchedFlow._id);
        console.log("📋 Flow data:", matchedFlow);
      } else {
        throw new Error("No matching flow found");
      }
    } catch (error) {
      console.error("❌ Error matching flow:", error);
      setError(error.message || "Failed to match flow");
    } finally {
      setLoading(false);
    }
  }, [topic, subTopic, birthYear, gender]);

  // Match flow when topic is available
  useEffect(() => {
    if (topic && !flowId) {
      matchFlow();
    }
  }, [topic, flowId, matchFlow]);

  const loadNext = async (cid) => {
    const nextRes = await getNextAction(cid);
    if (!nextRes?.success) throw new Error(nextRes?.message || "getNextAction failed");
    const action = nextRes.action;
    setCurrentAction(action);

    // Handle linkToExistingConversation - automatically switch flow seamlessly
    if (action?.type === "linkToExistingConversation") {
      const linkedFlowId = action?.content?.flowId;
      if (!linkedFlowId) {
        console.error("❌ linkToExistingConversation action missing flowId");
        setError("Invalid linkToExistingConversation action: flowId is required");
        return null;
      }
      
      try {
        // Answer the current action to mark it as completed
        await answerAction({ chatId: cid });
        
        // Initialize the linked flow (this will update the session to the new flowId)
        const initRes = await initFlow({ chatId: cid, flowId: linkedFlowId });
        if (!initRes?.success) {
          throw new Error(initRes?.message || "Failed to initialize linked flow");
        }
        
        // Update the current flowId state
        setFlowId(linkedFlowId);
        console.log("✅ Seamlessly switched to linked flow:", linkedFlowId);
        
        // Recursively load the first action from the linked flow
        return await loadNext(cid);
      } catch (error) {
        console.error("❌ Error switching to linked flow:", error);
        setError(error.message || "Failed to switch to linked conversation");
        return null;
      }
    }

    // פעולות בוט שמציגים מיד
    if (action?.type === "message") {
      const txt = textFromAction(action) || JSON.stringify(action.content || {});
      if (txt) pushBot(txt, { type: "message" });
    }

    if (action?.type === "endConversation") {
      const txt = textFromAction(action) || "סיימנו.";
      pushBot(txt, { type: "endConversation" });
      
      // Update chat status to "ended" when flow completes
      if (cid) {
        updateChatStatus({ chatId: cid, status: "ended" })
          .then(() => {
            console.log("✅ Chat status updated to 'ended'");
            // Trigger history refresh
            setHistoryRefreshTrigger(prev => prev + 1);
          })
          .catch(err => {
            console.error("❌ Error updating chat status to ended:", err);
          });
      }
    }

    // אם זה choice/openQuestion/link/upload — נציג “שאלה/הנחיה” כבוט
    if (
      action?.type === "choice" ||
      action?.type === "openQuestion" ||
      action?.type === "link" ||
      action?.type === "uploadImage" ||
      action?.type === "uploadFile"
    ) {
      const txt = textFromAction(action);
      if (txt) pushBot(txt, { type: action.type });
    }

    return action;
  };

  const boot = async () => {
    // Wait for flowId to be available
    if (!flowId) {
      console.log("⏳ Waiting for flowId...");
      return;
    }

    setError("");
    setLoading(true);
    try {
      let cid = chatId;

      // אם אין chatId — פותחים שיחה (אפשר להחליף למצב קבוע למעלה)
      if (!cid) {
        const startRes = await startConversation({ userId, topic, ipAddress: "127.0.0.1" });
        cid = startRes?.chat?._id;
        if (!cid) throw new Error("startConversation לא החזיר chatId");
        setChatId(cid);
      }

      // init flow - now flowId should be available
      if (!flowId) {
        throw new Error("flowId is required but not available");
      }
      
      const initRes = await initFlow({ chatId: cid, flowId: flowId });
      if (!initRes?.success) throw new Error(initRes?.message || "initFlow failed");

      // next
      await loadNext(cid);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  // Boot when flowId is available
  useEffect(() => {
    if (bootedRef.current || !flowId || !topic) return;
    bootedRef.current = true;
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowId, topic, userId]);

  // Helper function to convert chat_content to messages format
  const convertChatContentToMessages = useCallback((chatContent) => {
    if (!Array.isArray(chatContent) || chatContent.length === 0) {
      return [];
    }
    
    return chatContent.map((item, index) => {
      const role = item.type === "bot" ? "bot" : "user";
      let text = "";
      let meta = {};
      
      // Parse content
      if (typeof item.content === "string") {
        // Check if it's a CHOICE format
        if (item.content.startsWith("CHOICE: ")) {
          text = item.content.replace("CHOICE: ", "");
          meta = { ...item.meta, isChoice: true };
        } else if (item.content === "CONTINUE") {
          text = "המשך";
          meta = { isContinue: true };
        } else if (item.content === "ATTACHMENT") {
          text = "קובץ מצורף";
          meta = { ...item.meta, isAttachment: true };
        } else {
          text = item.content;
        }
      } else {
        text = JSON.stringify(item.content || {});
      }
      
      // Merge meta from item
      if (item.meta) {
        meta = { ...meta, ...item.meta };
      }
      
      return {
        id: `history-${item.timestamp || index}-${role}`,
        role,
        kind: "text",
        text,
        meta,
        timestamp: item.timestamp,
      };
    });
  }, []);

  // Handle chat selection from history
  const handleSelectChatFromHistory = useCallback(async (selectedChat) => {
    if (!selectedChat || !selectedChat._id) return;
    
    setLoading(true);
    setError("");
    try {
      // Set the selected chat
      const selectedChatId = selectedChat._id;
      const chatStatus = selectedChat.status || "active";
      setChatId(selectedChatId);
      
      // Clear current messages and action
      setMessages([]);
      setCurrentAction(null);
      
      // Check if chat is ended - set read-only mode
      const isEnded = chatStatus === "ended";
      
      // Load chat history from chat_content FIRST (always show history)
      if (selectedChat.chat_content && Array.isArray(selectedChat.chat_content) && selectedChat.chat_content.length > 0) {
        const historyMessages = convertChatContentToMessages(selectedChat.chat_content);
        setMessages(historyMessages);
        console.log(`✅ Loaded ${historyMessages.length} messages from chat history`);
      }
      
      // Reset boot flag to prevent auto-boot
      bootedRef.current = true; // Prevent auto-boot for selected chat
      
      // Try to get next action to see if flow is already initialized
      let flowInitialized = false;
      let nextAction = null;
      
      try {
        const nextRes = await getNextAction(selectedChatId);
        
        if (nextRes?.success) {
          if (nextRes.ended) {
            // Flow is ended - show read-only view with all history
            console.log("✅ Flow is ended, showing read-only view with full history");
            setIsReadOnly(true);
            setCurrentAction(null); // No current action for ended flows
            
            // Optionally show the end message if not already in history
            if (nextRes.action?.type === "endConversation") {
              const endText = typeof nextRes.action.content === "string" 
                ? nextRes.action.content 
                : nextRes.action.content?.text || "סיימנו.";
              // Check if this message is already in history
              const hasEndMessage = messages.some(msg => 
                msg.role === "bot" && (msg.text.includes(endText) || msg.text === endText)
              );
              if (!hasEndMessage) {
                pushBot(endText, { type: "endConversation" });
              }
            }
          } else if (nextRes.action) {
            // Flow is initialized and active - allow continuing
            console.log("✅ Flow is initialized and active, allowing continuation");
            flowInitialized = true;
            setIsReadOnly(false);
            nextAction = nextRes.action;
            setCurrentAction(nextRes.action);
            
            // If there's a message action, display it if not already in history
            if (nextRes.action.type === "message") {
              const txt = typeof nextRes.action.content === "string" 
                ? nextRes.action.content 
                : nextRes.action.content?.text || JSON.stringify(nextRes.action.content || {});
              if (txt) {
                // Check if this message is already in history
                const hasMessage = messages.some(msg => 
                  msg.role === "bot" && msg.text === txt
                );
                if (!hasMessage) {
                  pushBot(txt, { type: "message" });
                }
              }
            }
          }
        }
      } catch (nextError) {
        // If getNextAction fails, flow might not be initialized
        console.log("⚠️ Flow not initialized for this chat (getNextAction failed):", nextError?.message);
        flowInitialized = false;
      }
      
      // If flow is not initialized and chat is not ended, initialize it
      if (!flowInitialized && !isEnded) {
        console.log("🔄 Flow not initialized - initializing flow for selected chat");
        // Use the topic from the selected chat or current topic
        const chatTopic = selectedChat.topic || topic;
        
        if (chatTopic) {
          // Match flow for this topic
          const flowMatchRes = await flowMatch({ 
            topic: chatTopic, 
            subTopic: subTopic || selectedChat.subTopic, 
            birthYear: birthYear || selectedChat.birthYear, 
            gender: gender || selectedChat.gender,
            bestMatch: true 
          });
          
          if (flowMatchRes?.success && flowMatchRes?.data?._id) {
            const matchedFlowId = flowMatchRes.data._id;
            setFlowId(matchedFlowId);
            
            // Initialize the flow for this chat
            const initRes = await initFlow({ chatId: selectedChatId, flowId: matchedFlowId });
            if (initRes?.success) {
              // Load the first action
              await loadNext(selectedChatId);
              setIsReadOnly(false); // Allow interaction after initialization
            } else {
              throw new Error(initRes?.message || "Failed to initialize flow");
            }
          } else {
            throw new Error("Failed to match flow for selected chat");
          }
        } else {
          throw new Error("No topic found for selected chat");
        }
      } else if (isEnded) {
        // Flow is ended - ensure read-only mode is set
        setIsReadOnly(true);
        setCurrentAction(null);
      } else if (flowInitialized) {
        // Flow is initialized and active - ensure interaction is enabled
        setIsReadOnly(false);
      }
      
      // Scroll to bottom to show latest messages
      setTimeout(() => {
        if (listRef.current) {
          listRef.current.scrollTop = listRef.current.scrollHeight;
        }
      }, 100);
      
    } catch (e) {
      setError(e?.message || String(e));
      console.error("❌ Error loading selected chat:", e);
    } finally {
      setLoading(false);
    }
  }, [loadNext, topic, subTopic, birthYear, gender, convertChatContentToMessages, pushBot]);

  // Handle WebSocket flow updates (real-time flow state changes)
  useEffect(() => {
    if (flowUpdate && wsConnected) {
      console.log("📊 WebSocket flow update received:", flowUpdate);
      
      // Handle flow_action response from server
      if (flowUpdate.action) {
        setCurrentAction(flowUpdate.action);
        
        // Handle linkToExistingConversation automatically
        if (flowUpdate.action.type === "linkToExistingConversation") {
          const linkedFlowId = flowUpdate.action?.content?.flowId;
          if (linkedFlowId) {
            // The server should handle this, but we can also handle it here
            console.log("🔄 LinkToExistingConversation detected in WebSocket response");
          }
        }
        
        // Display bot messages immediately
        if (flowUpdate.action.type === "message") {
          const txt = textFromAction(flowUpdate.action) || JSON.stringify(flowUpdate.action.content || {});
          if (txt) pushBot(txt, { type: "message" });
        }
        
        if (flowUpdate.action.type === "endConversation") {
          const txt = textFromAction(flowUpdate.action) || "סיימנו.";
          pushBot(txt, { type: "endConversation" });
          
          // Update chat status to "ended" when flow completes via WebSocket
          if (chatId) {
            updateChatStatus({ chatId, status: "ended" })
              .then(() => {
                console.log("✅ Chat status updated to 'ended' via WebSocket");
                // Trigger history refresh
                setHistoryRefreshTrigger(prev => prev + 1);
              })
              .catch(err => {
                console.error("❌ Error updating chat status to ended:", err);
              });
          }
        }
        
        // Display question/prompt for interactive actions
        if (
          flowUpdate.action.type === "choice" ||
          flowUpdate.action.type === "openQuestion" ||
          flowUpdate.action.type === "link" ||
          flowUpdate.action.type === "uploadImage" ||
          flowUpdate.action.type === "uploadFile"
        ) {
          const txt = textFromAction(flowUpdate.action);
          if (txt) pushBot(txt, { type: flowUpdate.action.type });
        }
      }
      
      // Handle flow ended
      if (flowUpdate.ended) {
        console.log("✅ Flow ended via WebSocket");
        
        // Update chat status to "ended" when flow ends
        if (chatId) {
          updateChatStatus({ chatId, status: "ended" })
            .then(() => {
              console.log("✅ Chat status updated to 'ended' (flow ended)");
              // Trigger history refresh
              setHistoryRefreshTrigger(prev => prev + 1);
            })
            .catch(err => {
              console.error("❌ Error updating chat status to ended:", err);
            });
        }
      }
    }
  }, [flowUpdate, wsConnected]);

  // Handle WebSocket errors
  useEffect(() => {
    if (wsError) {
      console.error("❌ WebSocket error:", wsError);
      // Don't show WebSocket errors to user unless critical
      // setError(wsError.message || "WebSocket connection error");
    }
  }, [wsError]);

  // ====== handlers ======
  const onSendText = async (text) => {
    const value = (text || "").trim();
    if (!value || !chatId) return;

    setLoading(true);
    setError("");
    try {
      pushUser(value);

      // Send typing indicator via WebSocket
      if (wsConnected) {
        sendTyping(true);
      }

      // Try WebSocket first if connected, fallback to REST
      if (wsConnected && sendFlowAnswer) {
        const wsSuccess = sendFlowAnswer('openQuestion', { text: value });
        if (wsSuccess) {
          // WebSocket will send flow_action response with next action
          // The flowUpdate effect will handle it
          if (wsConnected) sendTyping(false);
          setLoading(false); // Don't wait, WebSocket will update via flowUpdate
          return;
        }
      }

      // Fallback to REST API
      const ansRes = await answerAction({ chatId, text: value });
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");

      if (wsConnected) sendTyping(false);
      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
      if (wsConnected) sendTyping(false);
    } finally {
      setLoading(false);
    }
  };

  const onChoose = async (opt) => {
    if (!chatId || isReadOnly) return;

    const optionId = typeof opt === "string" ? opt : opt.id;
    const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id);

    setLoading(true);
    setError("");
    try {
      pushUser(label, { optionId });

      // Try WebSocket first if connected, fallback to REST
      if (wsConnected && sendFlowAnswer) {
        const wsSuccess = sendFlowAnswer('choice', { optionId, label });
        if (wsSuccess) {
          // WebSocket will send flow_action response with next action
          // The flowUpdate effect will handle it
          setLoading(false); // Don't wait, WebSocket will update via flowUpdate
          return;
        }
      }

      // Fallback to REST API
      const ansRes = await answerAction({ chatId, optionId, label });
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");

      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const onContinue = async () => {
    if (!chatId || isReadOnly) return;
    setLoading(true);
    setError("");
    try {
      // Normal continue - just answer and move forward
      // Note: linkToExistingConversation is handled automatically in loadNext
      const ansRes = await answerAction({ chatId }); // payload ריק מתקדם
      if (!ansRes?.success) throw new Error(ansRes?.message || "answerAction failed");
      await loadNext(chatId);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const actionType = currentAction?.type;
  const options = useMemo(() => optionsFromAction(currentAction), [currentAction]);

  return (
    <div className="cb-shell" dir="rtl">
      <ChatHistory 
        userId={userId} 
        selectedChatId={chatId}
        onSelectChat={handleSelectChatFromHistory}
        refreshTrigger={historyRefreshTrigger}
        showHistory={showHistoryMobile}
        onToggleHistory={() => setShowHistoryMobile(!showHistoryMobile)}
      />
      {/* Mobile overlay when sidebar is open */}
      {showHistoryMobile && (
        <div 
          className="cb-sidebar-overlay"
          onClick={() => setShowHistoryMobile(false)}
          aria-hidden="true"
        />
      )}
      <div className="cb-main-container">
      <header className="cb-header">
        <div className="cb-header__left">
          <div className="cb-title">{logo && <img src={logo} alt="logo" width={100}/>}</div>
          <div className="cb-subtitle">
            Flow session • {chatId ? `chatId: ${chatId}` : "starting..."}
            {wsConnected && (
              <span style={{ marginLeft: "8px", color: "#4caf50", fontSize: "12px" }}>
                ● Connected
              </span>
            )}
            {wsConnecting && (
              <span style={{ marginLeft: "8px", color: "#ff9800", fontSize: "12px" }}>
                ● Connecting...
              </span>
            )}
            {!wsConnected && !wsConnecting && chatId && (
              <span style={{ marginLeft: "8px", color: "#f44336", fontSize: "12px" }}>
                ● Offline
              </span>
            )}
          </div>
        </div>

        <div className="cb-header__right">
          {/* Mobile history toggle button */}
          <button
            className="cb-iconBtn cb-header__historyToggle"
            onClick={() => setShowHistoryMobile(!showHistoryMobile)}
            title="היסטוריית שיחות"
            aria-label="Toggle chat history"
            style={{ 
              fontSize: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ☰
          </button>
          <button
            className="cb-iconBtn"
            onClick={() => window.location.reload()}
            title="רענון"
          >
            ↻
          </button>
        </div>
      </header>

      {error && (
        <div className="cb-alert">
          <div className="cb-alert__title">שגיאה</div>
          <div className="cb-alert__text">{error}</div>
          <button 
            className="cb-btn cb-btn--ghost" 
            onClick={boot} 
            disabled={loading}
            style={{ color: "var(--text)" }}
          >
            נסי שוב
          </button>
        </div>
      )}

      <main className={`cb-main ${isReadOnly ? 'cb-main--readonly' : ''}`} ref={listRef}>
        <div className="cb-rail">
          {messages.map((m) => (
            <MessageBubble key={m.id} m={m} />
          ))}

          {(loading || wsTyping) && (
            <div className="cb-row cb-row--bot">
              <div className="cb-bubble cb-bubble--bot cb-bubble--typing">
                <span className="dot" style={{ backgroundColor: "rgba(255, 255, 255, 0.6)" }} />
                <span className="dot" style={{ backgroundColor: "rgba(255, 255, 255, 0.6)" }} />
                <span className="dot" style={{ backgroundColor: "rgba(255, 255, 255, 0.6)" }} />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="cb-footer">
        {/* CHOICE */}
        {actionType === "choice" && (
          <ChoiceGrid
            options={options}
            disabled={loading || isReadOnly}
            onChoose={onChoose}
          />
        )}

        {/* OPEN QUESTION */}
        {actionType === "openQuestion" && (
          <Composer 
            disabled={loading || !wsConnected || isReadOnly} 
            onSend={onSendText}
            onTyping={(isTyping) => {
              if (wsConnected) sendTyping(isTyping);
            }}
          />
        )}

        {/* MESSAGE */}
        {actionType === "message" && (
          <div className="cb-footerRow">
            <button 
              className="cb-btn cb-btn--primary" 
              onClick={onContinue} 
              disabled={loading || isReadOnly}
              style={{ color: "white" }}
            >
              המשך
            </button>
          </div>
        )}

        {/* LINK */}
        {actionType === "link" && (
          <LinkCard action={currentAction} onContinue={onContinue} disabled={loading || isReadOnly} />
        )}

        {/* UPLOAD placeholders */}
        {(actionType === "uploadImage" || actionType === "uploadFile") && (
          <UploadCard action={currentAction} onContinue={onContinue} disabled={loading || isReadOnly} />
        )}

        {/* END - Show "New Conversation" button for ended chats */}
        {actionType === "endConversation" && (
          <div className="cb-footerRow">
            <button 
              className="cb-btn cb-btn--primary" 
              onClick={() => window.location.reload()}
              style={{ color: "white" }}
            >
              שיחה חדשה
            </button>
          </div>
        )}

        {/* Show "New Conversation" button when in read-only mode (ended chat) */}
        {isReadOnly && !actionType && (
          <div className="cb-footerRow">
            <button 
              className="cb-btn cb-btn--primary" 
              onClick={() => window.location.reload()}
              style={{ color: "white" }}
            >
              שיחה חדשה
            </button>
          </div>
        )}

       
        {/* {!actionType && (
          <div className="cb-footerRow">
            <button 
              className="cb-btn cb-btn--primary" 
              onClick={boot} 
              disabled={loading}
              style={{ color: "white" }}
            >
              התחל
            </button>
          </div>
        )} */}
      </footer>
      </div>
    </div>
  );
}

function MessageBubble({ m }) {
  const isUser = m.role === "user";
  return (
    <div className={`cb-row ${isUser ? "cb-row--user" : "cb-row--bot"}`}>
      <div 
        className={`cb-bubble ${isUser ? "cb-bubble--user" : "cb-bubble--bot"}`}
        style={{
          color: "var(--text)",
        }}
      >
        {m.text || "..."}
      </div>
    </div>
  );
}

function Composer({ disabled, onSend, onTyping }) {
  const [text, setText] = useState("");
  const typingTimeoutRef = useRef(null);

  const handleChange = (e) => {
    const newText = e.target.value;
    setText(newText);

    // Send typing indicator
    if (onTyping) {
      onTyping(true);
      
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Stop typing indicator after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        if (onTyping) onTyping(false);
      }, 2000);
    }
  };

  const handleSend = (value) => {
    setText("");
    if (onTyping) {
      onTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
    onSend(value);
  };

  return (
    <div className="cb-composer">
      <input
        className="cb-input"
        value={text}
        disabled={disabled}
        placeholder="כתבי כאן…"
        onChange={handleChange}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            const v = text.trim();
            if (v) {
              handleSend(v);
            }
          }
        }}
        style={{
          color: "var(--text)",
          backgroundColor: "rgba(255, 255, 255, 0.08)",
        }}
      />
      <button
        className="cb-btn cb-btn--primary"
        disabled={disabled || !text.trim()}
        onClick={() => {
          const v = text.trim();
          if (v) {
            handleSend(v);
          }
        }}
        style={{
          color: "white",
        }}
      >
        שלח
      </button>
    </div>
  );
}

function ChoiceGrid({ options, disabled, onChoose }) {
  if (!options?.length) {
    return (
      <div className="cb-hint" style={{ 
        textAlign: "center", 
        padding: "16px",
        color: "var(--muted)",
        fontSize: "14px"
      }}>
        אין אפשרויות זמינות
      </div>
    );
  }
  return (
    <div className="cb-choices">
      {options.map((opt, index) => {
        const id = typeof opt === "string" ? opt : (opt.id || `option-${index}`);
        const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id || `אפשרות ${index + 1}`);
        return (
          <button
            key={id}
            className="cb-choiceBtn"
            disabled={disabled}
            onClick={() => onChoose(opt)}
            style={{
              color: "var(--text)",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid var(--border)",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function LinkCard({ action, onContinue, disabled }) {
  const c = action?.content || {};
  const text = c.text || c.question || "קישור";
  const url = c.url;

  return (
    <div className="cb-card">

      {url ? (
        <a className="cb-linkBtn" href={url} target="_blank" rel="noreferrer">
          פתח קישור
        </a>
      ) : (
        <div className="cb-hint">אין URL בקונטנט</div>
      )}

      <button 
        className="cb-btn cb-btn--primary" 
        onClick={onContinue} 
        disabled={disabled}
        style={{ color: "white" }}
      >
        המשך
      </button>
    </div>
  );
}

function UploadCard({ action, onContinue, disabled }) {
  const c = action?.content || {};
  const caption = c.caption || c.text || "העלאה";
  const imgUrl = c.imageUrl;
  const imageBase64 = c.imageBase64 || c.base64 || c.image; // Check for base64 data in various fields
  
  // Resolve image URL - handle base64, full URLs, and relative paths
  const resolvedImgUrl = useMemo(() => {
    // Priority 1: If base64 data is provided directly, use it as data URL
    if (imageBase64) {
      // Check if it already has data: prefix
      if (typeof imageBase64 === 'string' && imageBase64.startsWith("data:")) {
        return imageBase64;
      }
      // Otherwise, assume it's base64 string and add data URL prefix
      // Detect image type: /9j/ = JPEG, iVBORw0KGgo = PNG
      let imageType = 'image/jpeg'; // default
      if (typeof imageBase64 === 'string') {
        if (imageBase64.startsWith('iVBORw0KGgo') || imageBase64.includes('PNG')) {
          imageType = 'image/png';
        } else if (imageBase64.startsWith('/9j/') || imageBase64.includes('JPEG') || imageBase64.includes('JFIF')) {
          imageType = 'image/jpeg';
        }
        return `data:${imageType};base64,${imageBase64}`;
      }
    }
    
    // Priority 2: If imageUrl is provided
    if (imgUrl) {
      console.log("imgUrl", imgUrl);
      // If it's already a data URL, use it as-is
      if (imgUrl.startsWith("data:")) {
        return imgUrl;
      }
      
      // If it's a localhost:3000 URL, replace with API_ROOT (localhost:3004)
      if (imgUrl.includes("localhost:3000")) {
        return imgUrl.replace("http://localhost:3000", API_ROOT);
      }
      
      // If it's already a full URL (http/https), use it as-is
      if (imgUrl.startsWith("http://") || imgUrl.startsWith("https://")) {
        return imgUrl;
      }
      
      // If it's a relative path (starts with /), prepend API_ROOT
      if (imgUrl.startsWith("/")) {
        return `${API_ROOT}${imgUrl}`;
      }
      
      // Otherwise, prepend API_ROOT with a slash
      return `${API_ROOT}/${imgUrl}`;
    }
    
    return null;
  }, [imgUrl, imageBase64]);

  return (
    <div className="cb-card">
      

      {resolvedImgUrl && (
        <div className="cb-imageWrap">
          <img 
            className="cb-image" 
            src={resolvedImgUrl} 
            alt={caption || "upload prompt"}
            onError={(e) => {
              console.error("Failed to load image:", resolvedImgUrl);
              e.target.style.display = "none";
            }}
            style={{
              maxWidth: "100%",
              height: "auto",
              display: "block"
            }}
          />
        </div>
      )}

     

      <button 
        className="cb-btn cb-btn--primary" 
        onClick={onContinue} 
        disabled={disabled}
        style={{ color: "white" }}
      >
        דלג/המשך
      </button>
    </div>
  );
}

function LinkToExistingConversation({ action, onContinue, disabled }) {
  const c = action?.content || {};
  const flowId = c.flowId;
  const text = c.text || c.question || c.message || "מעבר לשיחה קשורה...";

  return (
    <div className="cb-card">
      <div className="cb-card__title">{text}</div>
      {flowId && (
        <div className="cb-hint" style={{ fontSize: "12px", color: "var(--muted)" }}>
          Flow ID: {flowId}
        </div>
      )}
      <button 
        className="cb-btn cb-btn--primary" 
        onClick={onContinue} 
        disabled={disabled}
        style={{ color: "white" }}
      >
        המשך לשיחה הקשורה
      </button>
    </div>
  );
}

export default FlowChatPage;
