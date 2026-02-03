

import React, { useEffect, useState } from "react";
import useChatStore from "../../stores/chatStore";
import { startConversation } from "../../api/chatApi";

import ChatStep from "./steps/ChatStep";

const ChatFlow = ({ onBack }) => {
  const { getField, setUserData } = useChatStore();
  const userId = getField("userId");
  const topic = getField("selectedTopic");
  const chatId = getField("chatId");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ יוצרים שיחה פעם אחת כשיש userId + topic ועדיין אין chatId
  useEffect(() => {
    (async () => {
      try {
        setError("");

        if (chatId) return;
        if (!userId || !topic) return;

        setLoading(true);
        const res = await startConversation({ userId, topic });

        if (!res?.success || !res?.chat?._id) {
          throw new Error(res?.message || "Failed to start conversation");
        }

        setUserData({
          chatId: res.chat._id,
          routerUsed: res.chat.router_used || null,
        });
      } catch (e) {
        console.error(e);
        setError("לא הצלחתי לפתוח שיחה. נסי שוב.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, topic, chatId]);

  if (loading) return <div style={{ direction: "rtl", padding: 16 }}>פותח שיחה…</div>;

  if (error) {
    return (
      <div style={{ direction: "rtl", padding: 16 }}>
        <div style={{ background: "#ffecec", border: "1px solid #ffb3b3", padding: 10, borderRadius: 8 }}>
          {error}
        </div>
        <button style={{ marginTop: 12 }} onClick={onBack}>
          חזרה
        </button>
      </div>
    );
  }

  if (!chatId) return <div style={{ direction: "rtl", padding: 16 }}>מכין את הצ׳אט…</div>;

  return <ChatStep onBack={onBack} />;
};

export default ChatFlow;
