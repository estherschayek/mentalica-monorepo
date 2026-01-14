const MessageBubble=({ m })=> {
    const isUser = m.role === "user";
    return (
      <div className={`cb-row ${isUser ? "cb-row--user" : "cb-row--bot"}`}>
        <div 
          className={`cb-bubble ${isUser ? "cb-bubble--user" : "cb-bubble--bot"}`}
          style={{
            color: "var(--text)",
          }}
        >
          {m.text || "..."}
        </div>
      </div>
    );
  }

  export default MessageBubble;