// ChatMessagesContainer.jsx
import React, { useEffect, useState } from "react";
import styles from "./style.module.scss";
import MessagesList from "../MessagesList";
import Input from "@commonClient/components/Input";
import Button from "@commonClient/components/Button/Button";
import useChatStore from "../../stores/chatStore";
import { startConversation, sendMessage } from "../../api/chatApi";
import { initAuth, generateUUID, sendUUIDByEmail, loginWithUUID, completeProfile, updateProfile } from "../api/authApi";

const ChatMessagesContainer = ({ chatId: chatIdProp, userId: userIdProp }) => {
  const { getUserData, setUserData } = useChatStore();
  const userData = getUserData();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatId = chatIdProp || userData.chatId;
  const userId = userIdProp || userData.userId;

  // ✅ מתחילים שיחה אם אין chatId
  useEffect(() => {
    (async () => {
      if (!userId) return;
      if (chatId) return;

      try {
        setLoading(true);
        const res = await startConversation({ userId, topic: userData.selectedTopic || null });
        if (res?.success && res?.chatId) {
          setUserData({ chatId: res.chatId });
        }
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const onSend = async () => {
    const text = message.trim();
    if (!text || !userId) return;

    const cid = chatIdProp || userData.chatId;
    if (!cid) return;

    setMessages((prev) => [...prev, { sender: "user", message: text, id: `u-${Date.now()}` }]);
    setMessage("");

    try {
      setLoading(true);

      const res = await sendMessage({ chatId: cid, message: text });

      const botText =
        res?.reply ||
        res?.botMessage ||
        res?.message ||
        "קיבלתי, תודה. אפשר להמשיך.";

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
        <Button className={styles.sendButton} variant="primary" onClick={onSend} disabled={loading || !message.trim()}>
          שלח
        </Button>
      </div>
    </div>
  );
};

export default ChatMessagesContainer;
