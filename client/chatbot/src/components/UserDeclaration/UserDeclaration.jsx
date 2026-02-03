const UserDeclaration = ({ isLoading, userDeclaration,accepted, onAcceptChange, onContinue }) => {
    console.log("🔵 UserDeclaration rendered, accepted:", accepted, "userDeclaration:", userDeclaration);
    
    if (!userDeclaration) {
      return (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          אין הצהרת משתמש זמינה
        </div>
      );
    }
  
    return (
      <>
        <h2
        style={{ paddingTop: 50 }}>הצהרת משתמש</h2>
        <div
          style={{
            background: "#f5f5f5",
            padding: 15,
            borderRadius: 8,
            marginBottom: 15,
            whiteSpace: "pre-wrap",
            textAlign: "right",
            minHeight: 100,
          }}
        >
          {userDeclaration || "אין הצהרת משתמש זמינה"}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 15 }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => {
              console.log("🔵 Checkbox changed to:", e.target.checked);
              onAcceptChange(e.target.checked);
            }}
            disabled={isLoading}
          />
          <span>הבנתי ואני מסכים/ה</span>
        </label>
        <button
          onClick={() => {
            console.log("🔵 Continue button clicked, accepted:", accepted);
            onContinue();
          }}
          disabled={isLoading || !accepted}
          style={{ marginTop: 10 }}
          className="cb-btn cb-btn--primary"
        >
          {isLoading ? "טוען…" : "המשך"}
        </button>
      </>
    )
}

export default UserDeclaration;