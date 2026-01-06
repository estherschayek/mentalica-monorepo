const IntroKnownClient = ({isLoading, introKnownClient, onContinue, userName}) => {
    return (
        <>
             <h2>שלום, {userName}</h2>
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
                {introKnownClient}
            </div>
            <button onClick={onContinue} disabled={isLoading} style={{ marginTop: 10 }}>
                {isLoading ? "טוען…" : "המשך"}
            </button>
        </>
    )
}

export default IntroKnownClient;