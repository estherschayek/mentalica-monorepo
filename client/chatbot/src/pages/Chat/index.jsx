import { useEffect } from "react";
import styles from "./style.module.scss";

import ChatbotInitial from "../ChatbotInitial/ChatbotInitial";
import useChatStore from "../../stores/chatStore";
import ChatErrorBoundary from "../../errorBoundary/chatErrorBoundary";
import logo from '@commonClient/assets/logo.svg';


/**
 * Chat Page Component
 * 
 * Main entry point for the chatbot interface. Handles:
 * - User onboarding flow (via ChatbotInitial)
 * - URL parameter handling for direct chat access
 * - Error boundary wrapping for error handling
 */
const Chat = () => {
  const { setUserData } = useChatStore();

  // Handle URL parameters for direct chat access (e.g., from email links)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const chatId = urlParams.get("chatId");
    const userId = urlParams.get("userId");

    if (chatId && userId) {
      setUserData({ chatId, userId });
    }
  }, [setUserData]);

  /**
   * Handles completion of the initial onboarding flow
   * @param {Object} data - Completion data containing userId and other user info
   */
  const handleOnboardingComplete = (data) => {
    if (data?.userId) {
      setUserData({ userId: data.userId });
    }
  };

  return (
    <div className={styles.chatPage}>
      <div className={styles.contentArea}>
        <ChatErrorBoundary>      
          <ChatbotInitial onComplete={handleOnboardingComplete} />
        </ChatErrorBoundary>
      </div>
    </div>
  );
};

export default Chat;
