const LinkToExistingConversation = ({ action, onContinue, disabled }) => {
    const c = action?.content || {};
    const flowId = c.flowId;
    const text = c.text || c.question || c.message || "מעבר לשיחה קשורה...";
  
    return (
      <div className="cb-card">
        <div className="cb-card__title">{text}</div>
        {flowId && (
          <div className="cb-hint" style={{ fontSize: "12px", color: "var(--muted)" }}>
            Flow ID: {flowId}
          </div>
        )}
        <button 
          className="cb-btn cb-btn--primary" 
          onClick={onContinue} 
          disabled={disabled}
          style={{ color: "white" }}
        >
          המשך לשיחה הקשורה
        </button>
      </div>
    );
  }
  export default LinkToExistingConversation;