const Introduction = ({ isLoading, introduction, onContinue }) => {
    return (
        <>
            <h2>הקדמה</h2>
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
            <button onClick={onContinue} disabled={isLoading} style={{ marginTop: 10 }}>
                {isLoading ? "טוען…" : "המשך"}
            </button>
        </>
    )
}

export default Introduction;