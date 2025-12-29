// import React, { useMemo } from "react";
// import styles from "./style.module.scss";
// import { useTranslation } from "react-i18next";
// import TopicItem from "./TopicItem";
// import Tooltip from "@commonClient/components/Tooltip";
// import AssistantBubble from "../AssistantBubble";
// import useChatStore from "../../stores/chatStore";

// const ChatTopics = () => {
//   const { t } = useTranslation();
//   const { setUserData, getField } = useChatStore();

//   const topics = useMemo(() => {
//     const base = [
//       t("socialStatus"),
//       t("drugUse"),
//       t("emotionalDistress"),
//       t("relationshipIssues"),
//       // ❌ הוסר מפתח בעייתי
//       t("familyRelations"),
//       t("physicalActivity"),
//       t("parentingGuidance"),
//       t("properNutrition"),
//       t("eatingDisorders"),
//     ];
//     return Array.from(new Set(base.filter(Boolean)));
//   }, [t]);

//   const selectedTopic = getField("selectedTopic");

//   return (
//     <div className={styles.chatTopics}>
//       <div className={styles.chatTopic}>
//         <div className={styles.chatTopicTitle}>
//           <AssistantBubble message={t("start")} className={styles.assistantBubble} />
//         </div>

//         <div className={styles.topicTitle}>{t("chooseTopic")}</div>

//         <div className={styles.topicItems}>
//           {topics.map((topic) => (
//             <TopicItem
//               key={topic}
//               topic={topic}
//               onClick={() => setUserData({ selectedTopic: topic })}
//               disabled={false}
//               className={selectedTopic === topic ? styles.selected : ""}
//             />
//           ))}
//         </div>

//         <div className={styles.customTopicSection}>
//           <TopicItem
//             topic={t("customOrganizationChat")}
//             onClick={() => setUserData({ selectedTopic: t("customOrganizationChat") })}
//             disabled={false}
//           />
//           <Tooltip
//             content={t("customOrganizationChatTooltip")}
//             position="top"
//             className={styles.customTopicTooltip}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ChatTopics;


import React, { useMemo } from "react";
import styles from "./style.module.scss";
import { useTranslation } from "react-i18next";
import TopicItem from "./TopicItem";
import Tooltip from "@commonClient/components/Tooltip";
import AssistantBubble from "../AssistantBubble";
import useChatStore from "../../stores/chatStore";

const ChatTopics = () => {
  const { t } = useTranslation();
  const { setUserData, getField } = useChatStore();

  const topics = useMemo(() => {
    const base = [
      t("socialStatus"),
      t("drugUse"),
      t("emotionalDistress"),
      t("relationshipIssues"),
      t("familyRelations"),
      t("physicalActivity"),
      t("parentingGuidance"),
      t("properNutrition"),
      t("eatingDisorders"),
    ];
    return Array.from(new Set(base.filter(Boolean)));
  }, [t]);

  const selectedTopic = getField("selectedTopic");

  return (
    <div className={styles.chatTopics}>
      <div className={styles.chatTopic}>
        <div className={styles.chatTopicTitle}>
          <AssistantBubble message={t("start")} className={styles.assistantBubble} />
        </div>

        <div className={styles.topicTitle}>{t("chooseTopic")}</div>

        <div className={styles.topicItems}>
          {topics.map((topic) => (
            <TopicItem
              key={topic}
              topic={topic}
              onClick={() => setUserData({ selectedTopic: topic })}
              disabled={false}
              className={selectedTopic === topic ? styles.selected : ""}
            />
          ))}
        </div>

        <div className={styles.customTopicSection}>
          <TopicItem
            topic={t("customOrganizationChat")}
            onClick={() => setUserData({ selectedTopic: t("customOrganizationChat") })}
            disabled={false}
          />
          <Tooltip
            content={t("customOrganizationChatTooltip")}
            position="top"
            className={styles.customTopicTooltip}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatTopics;
