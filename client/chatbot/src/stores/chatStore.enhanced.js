/**
 * Enhanced Chat Store with WebSocket Support
 * 
 * This store manages:
 * - User data
 * - Chat state
 * - Messages (with WebSocket integration)
 * - Avatar state
 * - Connection status
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const initialUserData = {
  uuid: "",
  email: "",
  fullName: "",
  nickname: "",
  gender: "",
  birthYear: "",
  language: "he",
  languages: [],
  userId: null,
  chatId: null,
  selectedTopic: "",
  selectedMainTopic: "",
  selectedSubTopic: "",
  organizationId: null,
};

const initialChatState = {
  messages: [],
  isTyping: false,
  avatarState: null,
  connectionStatus: "disconnected", // disconnected, connecting, connected
  lastMessageId: null,
};

const useChatStore = create(
  persist(
    (set, get) => ({
      // User data
      userData: { ...initialUserData },
      chatState: "initial", // initial, topic_selection, chat_flow

      // Chat state
      chat: { ...initialChatState },

      // Actions
      setChatState: (chatState) => set({ chatState }),

      setUserData: (data) =>
        set((state) => ({ userData: { ...state.userData, ...data } })),

      // Message management
      addMessage: (message) =>
        set((state) => ({
          chat: {
            ...state.chat,
            messages: [...state.chat.messages, message],
            lastMessageId: message.id,
          },
        })),

      updateMessage: (messageId, updates) =>
        set((state) => ({
          chat: {
            ...state.chat,
            messages: state.chat.messages.map((msg) =>
              msg.id === messageId ? { ...msg, ...updates } : msg
            ),
          },
        })),

      setMessages: (messages) =>
        set((state) => ({
          chat: {
            ...state.chat,
            messages,
            lastMessageId: messages.length > 0 ? messages[messages.length - 1].id : null,
          },
        })),

      clearMessages: () =>
        set((state) => ({
          chat: { ...state.chat, messages: [], lastMessageId: null },
        })),

      // Typing indicator
      setTyping: (isTyping) =>
        set((state) => ({
          chat: { ...state.chat, isTyping },
        })),

      // Avatar state
      setAvatarState: (avatarState) =>
        set((state) => ({
          chat: { ...state.chat, avatarState },
        })),

      // Connection status
      setConnectionStatus: (status) =>
        set((state) => ({
          chat: { ...state.chat, connectionStatus: status },
        })),

      // Getters
      getUserData: () => get().userData,
      getField: (field) => get().userData[field],
      getMessages: () => get().chat.messages,
      getLastMessage: () => {
        const messages = get().chat.messages;
        return messages.length > 0 ? messages[messages.length - 1] : null;
      },

      // Reset
      resetChatData: () =>
        set({
          chatState: "initial",
          userData: { ...initialUserData },
          chat: { ...initialChatState },
        }),

      resetChat: () =>
        set((state) => ({
          chat: { ...initialChatState },
        })),
    }),
    {
      name: "chatbot-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userData: state.userData,
        chatState: state.chatState,
        // Don't persist messages - they should be fetched from server
      }),
    }
  )
);

export default useChatStore;

