import { useState } from "react";

const UuidDelivery = ({ isLoading, uuid, onSendEmail, onShowOnScreen }) => {
    const [wantEmail, setWantEmail] = useState(null);
    const [email, setEmail] = useState("");
  
    return (
      <>
        <h2>האם לשלוח לך קוד במקרה של שימוש במכשיר אחר?</h2>
  
        {wantEmail === null && (
          <div style={{ display: "grid", gap: 10 }}>
            <button onClick={() => setWantEmail(true)} disabled={isLoading}>
              כן, שלחו למייל
            </button>
            <button onClick={() => setWantEmail(false)} disabled={isLoading}>
              לא, תציגו לי עכשיו
            </button>
          </div>
        )}
  
        {wantEmail === false && (
          <div style={{ marginTop: 12 }}>
            <div style={{ direction: "ltr", fontWeight: "bold", fontSize: 18, padding: 10, background: "#f5f5f5", borderRadius: 8 }}>
              {uuid}
            </div>
            <button style={{ marginTop: 10 }} onClick={onShowOnScreen} disabled={isLoading}>
              המשך
            </button>
          </div>
        )}
  
        {wantEmail === true && (
          <div style={{ marginTop: 12 }}>
            <label>כתובת מייל</label>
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
        )}
      </>
    );
}

export default UuidDelivery;