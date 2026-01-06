import { useState } from "react";

const EnterUuid = ({ isLoading, onSubmit }) => {
    const [val, setVal] = useState("");
  
    return (
      <>
        <h2>הזן/י את ה-UUID שלך</h2>
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="לדוגמה: TESTUUID123456"
          style={{ width: "100%", padding: 10, marginTop: 10 }}
          disabled={isLoading}
        />
        <button
          style={{ marginTop: 10 }}
          onClick={() => onSubmit(val.trim())}
          disabled={isLoading || !val.trim()}
        >
          {isLoading ? "בודק…" : "המשך"}
        </button>
      </>
    );
}

export default EnterUuid;