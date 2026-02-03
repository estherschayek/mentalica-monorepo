import React, { useEffect, useState, useCallback  } from 'react'; 
import { getAllUserChats } from '../../api/chatApi';


const ChatHistory = ({userId, selectedChatId, onSelectChat, refreshTrigger, showHistory, onToggleHistory}) => {
    // Add these state variables after existing state declarations
const [chatHistory, setChatHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
// Use prop showHistory if provided, otherwise use internal state
const [internalShowHistory, setInternalShowHistory] = useState(true);
const showHistoryState = showHistory !== undefined ? showHistory : internalShowHistory;
const setShowHistoryState = onToggleHistory || setInternalShowHistory;

const loadChatHistory = useCallback(async () => {
    if (!userId) return;
    
    setHistoryLoading(true);
    try {
      const res = await getAllUserChats({ userId });
      if (res?.success && res?.data) {
        setChatHistory(res.data);
      }
    } catch (error) {
      console.error("❌ Error loading chat history:", error);
    } finally {
      setHistoryLoading(false);
    }
  }, [userId]);

  // Load chat history when userId is available
useEffect(() => {
    if (userId) {
      loadChatHistory();
    }
  }, [userId, loadChatHistory]);

  // Reload history when selectedChatId changes or refreshTrigger changes to get updated status
  useEffect(() => {
    if (userId) {
      // Small delay to ensure server has updated the status
      const timer = setTimeout(() => {
        loadChatHistory();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [selectedChatId, refreshTrigger, userId, loadChatHistory]);

  // Handle clicking on a chat from history
const handleSelectChat = (chat) => {
    if (!chat || !chat._id || !onSelectChat) return;
    onSelectChat(chat);
  };

  return (
    <>
      {/* Chat History Sidebar */}
      <aside className={`cb-sidebar ${showHistoryState ? 'cb-sidebar--open' : 'cb-sidebar--closed'}`}>
      <div className="cb-sidebar__header">
        <h3 className="cb-sidebar__title">היסטוריית שיחות</h3>
        <button
          className="cb-sidebar__toggle"
          onClick={() => setShowHistoryState(!showHistoryState)}
          aria-label="Toggle sidebar"
        >
          {showHistoryState ? '✕' : '☰'}
        </button>
      </div>
      
      <div className="cb-sidebar__content">
        {historyLoading ? (
          <div className="cb-sidebar__loading">טוען...</div>
        ) : chatHistory.length === 0 ? (
          <div className="cb-sidebar__empty">אין שיחות קודמות</div>
        ) : (
          <div className="cb-sidebar__list">
            {chatHistory.map((chat) => (
              <button
                key={chat._id}
                className={`cb-sidebar__item ${selectedChatId === chat._id ? 'cb-sidebar__item--active' : ''}`}
                onClick={() => {
                  handleSelectChat(chat);
                  // Close sidebar on mobile after selection
                  if (onToggleHistory) {
                    setShowHistoryState(false);
                  }
                }}
                type="button"
              >
                <div className="cb-sidebar__item-header">
                  <span className="cb-sidebar__item-topic">
                    {chat.topic || 'שיחה ללא נושא'}
                  </span>
                  <span className="cb-sidebar__item-date">
                    {new Date(chat.start_time || chat.createdAt).toLocaleDateString('he-IL', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="cb-sidebar__item-meta">
                  <span className="cb-sidebar__item-status">
                    {(() => {
                      // If this is the currently selected chat, show as active
                      if (selectedChatId === chat._id) {
                        return 'פעיל';
                      }
                      // If chat status is ended (completed the flow), show as ended
                      if (chat.status === 'ended') {
                        return 'הסתיים';
                      }
                      // If chat status is active but not the selected one, show as in process
                      if (chat.status === 'active') {
                        return 'בתהליך';
                      }
                      // If chat was abandoned
                      if (chat.status === 'abandoned') {
                        return 'ננטש';
                      }
                      // Default fallback
                      return 'בתהליך';
                    })()}
                  </span>
                  {chat.chat_content && Array.isArray(chat.chat_content) && (
                    <span className="cb-sidebar__item-messages">
                      {chat.chat_content.length} הודעות
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
    </>
  );
};

export default ChatHistory;