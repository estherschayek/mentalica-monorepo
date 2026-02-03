const IntroKnownClient = ({isLoading, introKnownClient, onContinue, userName}) => {
    console.log("🔵 IntroKnownClient rendered with:", { 
        introKnownClient, 
        userName, 
        isLoading,
        hasContent: !!introKnownClient,
        contentLength: introKnownClient?.length || 0
    });
    
    return (
        <div style={{ direction: "rtl", width: "100%",paddingTop: "50px" }}>
            <h2 style={{ 
                color: "#2c3e50", 
                fontSize: "24px", 
                fontWeight: "600",
                marginBottom: "16px",
                textAlign: "right"
            }}>
                שלום {userName || "משתמש/ת"},
            </h2>
            <div
                style={{
                    background: "#f5f5f5",
                    padding: "20px",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    whiteSpace: "pre-wrap",
                    textAlign: "right",
                    minHeight: "100px",
                    border: introKnownClient ? "1px solid #e0e0e0" : "2px dashed #ccc",
                    color: "#333333",
                    fontSize: "16px",
                    lineHeight: "1.8",
                    direction: "rtl",
                    fontFamily: "inherit",
                    display: "block",
                    width: "100%",
                    boxSizing: "border-box",
                }}
            >
                {introKnownClient ? (
                    <span style={{ 
                        color: "#333333", 
                        fontSize: "16px",
                        display: "block",
                        width: "100%",
                        fontWeight: "400"
                    }}>
                        {introKnownClient}
                    </span>
                ) : (
                    <div style={{ color: "#999", fontStyle: "italic" }}>
                        {isLoading ? "טוען תוכן..." : "אין תוכן זמין"}
                    </div>
                )}
            </div>
            <button 
                onClick={onContinue} 
                disabled={isLoading} 
                style={{ 
                    marginTop: "10px",
                    padding: "12px 24px",
                    fontSize: "16px",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    backgroundColor: "#4a90e2",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "500",
                    width: "100%",
                    maxWidth: "200px"
                }}
                className="cb-btn cb-btn--primary"
            >
                {isLoading ? "טוען…" : "המשך"}
            </button>
        </div>
    )
}

export default IntroKnownClient;