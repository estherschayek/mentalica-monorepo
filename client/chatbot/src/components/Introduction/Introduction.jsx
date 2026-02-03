const Introduction = ({ isLoading, introduction, onContinue }) => {
    return (
        <>
            <h2 style={{ paddingTop: "50px" }}></h2>
            <div
                style={{
                    background: "#f5f5f5",
                    padding: 15,
                    borderRadius: 8,
                    marginBottom: 15,
                    whiteSpace: "pre-wrap",
                    textAlign: "right",
                }}
            >
                {introduction}
            </div>
            <button onClick={onContinue} disabled={isLoading}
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
                width: "80%",
                maxWidth: "200px"
            }}
            className="cb-btn cb-btn--primary" >
                {isLoading ? "טוען…" : "המשך"}
            </button>
        </>
    )
}

export default Introduction;