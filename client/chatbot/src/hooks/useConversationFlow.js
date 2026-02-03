import { useState, useCallback, useEffect } from 'react';
import { 
  sendMessage, 
  endConversation, 
  calculateWordCount,
  getAIResponse 
} from '../api/chatApi';
import useChatStore from '../stores/chatStore';
import { initAuth, generateUUID, sendUUIDByEmail, loginWithUUID, completeProfile, updateProfile } from "../api/authApi";

/**
 * Custom hook for managing conversation flow with backend integration
 */
export const useConversationFlow = (chatId) => {
  const { getUserData } = useChatStore();
  const userData = getUserData();
  
  const [totalWords, setTotalWords] = useState(0);
  const [shouldEndConversation, setShouldEndConversation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const WORD_LIMIT = 500;

  /**
   * Track message and update word count
   */
  const trackMessage = useCallback(async (message, actionType = 'user_message') => {
    if (!chatId || !message) return;

    try {
      setIsLoading(true);
      const wordCount = calculateWordCount(message);
      
      const response = await sendMessage(chatId, message, actionType, wordCount);
      
      if (response.success) {
        setTotalWords(response.total_words || 0);
        setShouldEndConversation(response.shouldEnd || false);
      }
      
      setIsLoading(false);
      return response;
    } catch (err) {
      console.error('Error tracking message:', err);
      setError('Error saving message');
      setIsLoading(false);
      throw err;
    }
  }, [chatId]);

  /**
   * Get AI response for open-ended question
   */
  const getAIAnswer = useCallback(async (userMessage, conversationContext) => {
    try {
      setIsLoading(true);
      const response = await getAIResponse(userMessage, conversationContext);
      
      if (response.success) {
        // Track the AI response as well
        await trackMessage(response.response, 'ai_response');
        setIsLoading(false);
        return response.response;
      }
      
      setIsLoading(false);
      return null;
    } catch (err) {
      console.error('Error getting AI response:', err);
      setError('Error getting AI response');
      setIsLoading(false);
      // Return fallback response
      return 'אני מבין/ה. ספר/י לי עוד על זה.';
    }
  }, [trackMessage]);

  /**
   * End conversation and trigger cleanup
   */
  const finishConversation = useCallback(async () => {
    if (!chatId) return;

    try {
      setIsLoading(true);
      const response = await endConversation(chatId);
      setIsLoading(false);
      return response;
    } catch (err) {
      console.error('Error ending conversation:', err);
      setError('Error ending conversation');
      setIsLoading(false);
      throw err;
    }
  }, [chatId]);

  /**
   * Check if word limit reached
   */
  const isWordLimitReached = useCallback(() => {
    return totalWords >= WORD_LIMIT;
  }, [totalWords]);

  /**
   * Get remaining words
   */
  const getRemainingWords = useCallback(() => {
    return Math.max(0, WORD_LIMIT - totalWords);
  }, [totalWords]);

  /**
   * Auto-end conversation when limit reached
   */
  useEffect(() => {
    if (shouldEndConversation && chatId) {
      // Don't auto-end here, let the UI handle it
      console.log('Conversation should end - word limit reached');
    }
  }, [shouldEndConversation, chatId]);

  return {
    totalWords,
    shouldEndConversation,
    isLoading,
    error,
    trackMessage,
    getAIAnswer,
    finishConversation,
    isWordLimitReached,
    getRemainingWords,
    WORD_LIMIT,
  };
};

export default useConversationFlow;
