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
  answerOpenQuestionAi,
  flowMatch,
  updateChatStatus,
} from "../../api/chatApi";

import ChatHistory from "../../components/ChatHistory/ChatHistory";
import ChoiceGrid from "../../components/FlowChatPage/ChoiceGrid"
import Composer from "../../components/FlowChatPage/Composer"
import LinkCard from "../../components/FlowChatPage/LinkCard"
import LinkToExistingConversation from "../../components/FlowChatPage/LinkToExistingConversation"
import MessageBubble from "../../components/FlowChatPage/MessageBubble"
import UploadCard from "../../components/FlowChatPage/UploadCard"
import profile from "../../assets/icons/profile.gif";
import newChat from "../../assets/icons/newChat.gif";
import history from "../../assets/icons/ChatHistory.gif";

const API_ROOT = import.meta.env.VITE_CHATBOT_API_URL || "http://localhost:3004";

const FlowChatPage = ({userId,  gender, birthYear, clickProfile}) => {
 
  // ====== מצב 2: עם פתיחת שיחה (אם כן עובד לך) ======
  
  // Note: userId, topic, gender, birthYear, subTopic are already available from props

  const [chatId, setChatId] = useState(null);
  const[ flowId,setFlowId] = useState(null);
  const [currentAction, setCurrentAction] = useState(null);
  const [agentMode, setAgentMode] = useState(false);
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
    aiStream,
    sendAiStream,
    clearAiStream,
  } = useWebSocketFlow(chatId, userId, uuid, !!chatId && !!userId && !!uuid);

  const bootedRef = useRef(false);
  const listRef = useRef(null);
  const streamingBotIdRef = useRef(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (!listRef.current) return;
      listRef.current.scrollTop = listRef.current.scrollHeight;
    });
  };
  useEffect(scrollToBottom, [messages, loading]);

  useEffect(() => {
    setAgentMode(false);
  }, [chatId]);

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

  const pushStreamingBot = (meta = {}) => {
    const id = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      {
        id,
        role: "bot",
        kind: "text",
        text: "",
        meta: { ...meta, streaming: true },
      },
    ]);
    return id;
  };

  const appendBotText = (id, chunk, finalText = null) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              text: finalText !== null ? finalText : m.text + chunk,
              meta: finalText !== null ? { ...m.meta, streaming: false } : m.meta,
            }
          : m
      )
    );
  };

  useEffect(() => {
    if (!aiStream) return;
    if (aiStream.event === "start") {
      streamingBotIdRef.current = pushStreamingBot({ type: "ai" });
    } else if (aiStream.event === "token" && streamingBotIdRef.current) {
      appendBotText(streamingBotIdRef.current, aiStream.token || "");
    } else if (aiStream.event === "end") {
      if (streamingBotIdRef.current) {
        appendBotText(streamingBotIdRef.current, "", aiStream.fullText || null);
      }
      streamingBotIdRef.current = null;
      setLoading(false);
      if (wsConnected) sendTyping(false);
    } else if (aiStream.event === "error") {
      setError(aiStream.message || "AI stream error");
      streamingBotIdRef.current = null;
      setLoading(false);
      if (wsConnected) sendTyping(false);
    }
    clearAiStream();
  }, [aiStream, wsConnected, sendTyping, clearAiStream]);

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
    if (!birthYear && !gender) {
      console.warn("⚠️ Cannot match flow: gender or birthYear is required");
      return;
    }
    
    try {
      setLoading(true);
      // Call the imported flowMatch function with bestMatch: true to get single best flow
      const flowMatchRes = await flowMatch({ 
       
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
        throw new Error("לא קיים נתב שיחה תואם מגדר וקבוצת גיל");
      }
    } catch (error) {
      console.error("❌ Error matching flow:", error);
      setError(error.message || "Failed to match flow");
    } finally {
      setLoading(false);
    }
  }, [ birthYear, gender]);

  // Match flow when topic is available
  useEffect(() => {
    if ( !flowId) {
      matchFlow();
    }
  }, [ flowId, matchFlow]);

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

    if (action?.type === "openQuestion") {
      setAgentMode(true);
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
        const startRes = await startConversation({ userId, ipAddress: "127.0.0.1" });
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
    if (bootedRef.current || !flowId) return;
    bootedRef.current = true;
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowId, userId]);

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
        const flowMatchRes = await flowMatch({ 
         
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
  }, [loadNext, birthYear, gender, convertChatContentToMessages, pushBot]);

  // Handle WebSocket flow updates (real-time flow state changes)
  useEffect(() => {
    if (flowUpdate && wsConnected) {
      console.log("📊 WebSocket flow update received:", flowUpdate);
      
      // Handle flow_action response from server
      if (flowUpdate.aiMessage) {
        pushBot(flowUpdate.aiMessage, { type: "ai" });
      }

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

        if (flowUpdate.action.type === "openQuestion") {
          setAgentMode(true);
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

      // Agent-mode: stay with AI and do not advance flow
      if (agentMode || currentAction?.type === "openQuestion") {
        if (wsConnected && sendAiStream) {
          const ok = sendAiStream(value);
          if (ok) {
            setLoading(false);
            return;
          }
        }

        const aiRes = await answerOpenQuestionAi({ chatId, text: value });
        if (!aiRes?.success) throw new Error(aiRes?.message || "aiAnswer failed");
        if (aiRes?.aiMessage) {
          pushBot(aiRes.aiMessage, { type: "ai" });
        }
        if (wsConnected) sendTyping(false);
        return;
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
      if (ansRes?.aiMessage) {
        pushBot(ansRes.aiMessage, { type: "ai" });
      }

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
            <img style={{ width: 20, height: 20 }} src={history} alt="history" />
          </button>
          <button
            className="cb-iconBtn"
            onClick={clickProfile}
            title="עריכת פרופיל"
          >
            <img style={{ width: 20, height: 20 }} src={profile} alt="profile" />
          </button>
          <button
            className="cb-iconBtn"
            onClick={() => window.location.reload()}
            title="שיחה חדשה"
          >
            <img style={{ width: 20, height: 20 }} src={newChat} alt="newChat" />
          </button>
        </div>
      </header>

      {error && (
        <div className="cb-alert">
          <div className="cb-alert__title">שגיאה</div>
          <div className="cb-alert__text" style={{ color: "red" }}>{error}</div>
          <button 
            className="cb-btn cb-btn--ghost" 
            onClick={() => window.location.reload()}
            disabled={loading}
            style={{ color: "var(--text)" }}
          >
           שיחה חדשה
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
      </footer>
      </div>
    </div>
  );
}

export default FlowChatPage;
