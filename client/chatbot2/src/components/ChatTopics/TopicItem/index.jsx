

import styles from "./style.module.scss";

const TopicItem = ({ topic = "חרדה", onClick, disabled = false, className = "" }) => {
  return (
    <div
      className={`${styles.topicItem} ${className}`}
      onClick={!disabled ? onClick : undefined}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") onClick?.();
      }}
      style={{
        opacity: disabled ? 0.6 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {topic}
    </div>
  );
};

export default TopicItem;
