const LinkCard=({ action, onContinue, disabled }) =>{
    const c = action?.content || {};
    const text = c.text || c.question || "קישור";
    const url = c.url;
  
    return (
      <div className="cb-card">
  
        {url ? (
          <a className="cb-linkBtn" href={url} target="_blank" rel="noreferrer">
            פתח קישור
          </a>
        ) : (
          <div className="cb-hint">אין URL בקונטנט</div>
        )}
  
        <button 
          className="cb-btn cb-btn--primary" 
          onClick={onContinue} 
          disabled={disabled}
          style={{ color: "white" }}
        >
          המשך
        </button>
      </div>
    );
  }
  export default LinkCard;