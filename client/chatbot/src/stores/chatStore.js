
import { create } from "zustand";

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
  userDeclaration:false,
  organizationId: "694cef177003323105486fa4",
};

const useChatStore = create((set, get) => ({
  chatState: "initial",
  userData: { ...initialUserData },

  setChatState: (chatState) => set({ chatState }),

  setUserData: (data) =>
    set((state) => ({ userData: { ...state.userData, ...data } })),

  resetChatData: () =>
    set({
      chatState: "initial",
      userData: { ...initialUserData },
    }),

  getUserData: () => get().userData,
  getField: (field) => get().userData[field],
}));

export default useChatStore;
