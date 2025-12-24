
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@commonClient/components/Button/Button";
import styles from "./style.module.scss";

import ChatTopics from "../../components/ChatTopics/index";
import ChatFlow from "../../components/ChatFlow/index";
import ChatbotInitial from "../../components/ChatbotInitial";
import useChatStore from "../../stores/chatStore";
import ChatErrorBoundary from "../../errorBoundary/chatErrorBoundary";

const CHAT_STATES = {
  INITIAL: "initial",
  TOPIC_SELECTION: "topic_selection",
  CHAT_FLOW: "chat_flow",
};

const Chat = () => {
  const { t } = useTranslation();
  const { setChatState, getField, setUserData } = useChatStore();

  const [currentState, setCurrentState] = useState(CHAT_STATES.INITIAL);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const chatId = urlParams.get("chatId");
    const userId = urlParams.get("userId");

    // ✅ רק אם יש chatId ב-URL -> נכנסים ישר לצ'אט
    if (chatId && userId) {
      setUserData({ chatId, userId });
      setCurrentState(CHAT_STATES.CHAT_FLOW);
      setChatState(CHAT_STATES.CHAT_FLOW);
    }
  }, [setChatState, setUserData]);

  const selectedTopic = getField("selectedTopic");

  const handleBackNavigation = () => {
    switch (currentState) {
      case CHAT_STATES.TOPIC_SELECTION:
        setCurrentState(CHAT_STATES.INITIAL);
        setChatState(CHAT_STATES.INITIAL);
        break;
      case CHAT_STATES.CHAT_FLOW:
        setCurrentState(CHAT_STATES.TOPIC_SELECTION);
        setChatState(CHAT_STATES.TOPIC_SELECTION);
        break;
      default:
        break;
    }
  };

  return (
    <div className={styles.chatPage}>
      <div className={styles.contentArea}>
        {currentState === CHAT_STATES.INITIAL && (
          <ChatErrorBoundary>
            <ChatbotInitial
              onComplete={({ userId }) => {
                setUserData({ userId });
                setCurrentState(CHAT_STATES.TOPIC_SELECTION);
                setChatState(CHAT_STATES.TOPIC_SELECTION);
              }}
            />
          </ChatErrorBoundary>
        )}

        {currentState === CHAT_STATES.TOPIC_SELECTION && (
          <ChatErrorBoundary>
            <>
              <ChatTopics />
              <Button
                onClick={() => {
                  setCurrentState(CHAT_STATES.CHAT_FLOW);
                  setChatState(CHAT_STATES.CHAT_FLOW);
                }}
                disabled={!selectedTopic}
              >
                {t("continueToVerify")}
              </Button>
              <div className={styles.privacyNotice}>{t("emailNotice")}</div>
            </>
          </ChatErrorBoundary>
        )}

        {currentState === CHAT_STATES.CHAT_FLOW && (
          <ChatErrorBoundary>
            <ChatFlow onBack={handleBackNavigation} />
          </ChatErrorBoundary>
        )}
      </div>
    </div>
  );
};

export default Chat;
