import { useState } from "react";
const UuidDelivery = ({ isLoading, uuid, onSendEmail, onShowOnScreen }) => {
    const [email, setEmail] = useState("");
  
    return (
      <>
        <h2 style={{ paddingTop: "50px" }}>הקוד הסודי שלך ל‑מנטליקה:</h2>
        <div style={{ marginTop: 12 }}>
          <div style={{ direction: "ltr", fontWeight: "bold", fontSize: 18, padding: 10,color: "hsl(288, 59.80%, 67.80%)", background: "#f5f5f5", borderRadius: 8 }}>
            {uuid}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label>שלח גם לכתובת המייל שלי</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@email.com"
            style={{ width: "100%", padding: 10, marginTop: 8 }}
            disabled={isLoading}
          />
          <button
            style={{ marginTop: 10 }}
            onClick={() => onSendEmail(email.trim())}
            disabled={isLoading || !email.trim()}
          >
            {isLoading ? "שולח…" : "שלח למייל"}
          </button>
        </div>

        <button onClick={onShowOnScreen} disabled={isLoading} style={{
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
                    maxWidth: "200px",
                    marginTop: 12
                }}
                className="cb-btn cb-btn--primary">
          המשך
        </button>
      </>
    );
}

export default UuidDelivery;