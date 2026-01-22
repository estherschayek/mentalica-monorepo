import { useState, useEffect } from "react";

const ProfileForm = ({ 
    isLoading,
    initial,
    languageLabel,
    anonymousExplanation,
    birthExplanation,
    genders,
    genderExplanation,
    onSubmit 
}) => {
    console.log("🔵 ProfileForm rendered, initial:", initial, "languageLabel:", languageLabel, "anonymousExplanation:", anonymousExplanation, "birthExplanation:", birthExplanation, "genderExplanation:", genderExplanation, "genders:", genders);
    const [nickname, setNickname] = useState(initial?.nickname || "");
    const [gender, setGender] = useState(initial?.gender || "");
    const [birthYear, setBirthYear] = useState(initial?.birthYear || "");

    // Update state when initial prop changes
    useEffect(() => {
        if (initial) {
            setNickname(initial.nickname || "");
            setGender(initial.gender || "");
            setBirthYear(initial.birthYear || "");
        }
    }, [initial]);

    return (
        <div className="cb-profileForm">
            <h2>כמה פרטים קצרים ונמשיך</h2>

            {anonymousExplanation && (
                <div
                    style={{
                        background: "#e3f2fd",
                        padding: 12,
                        borderRadius: 6,
                        marginBottom: 15,
                        fontSize: 14,
                        textAlign: "right",
                    }}
                >
                    {anonymousExplanation}
                </div>
            )}
            <label>כינוי</label>
            <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                style={{ width: "100%", padding: 10, marginTop: 6 }}
                disabled={isLoading}
            />

            {birthExplanation && (
                <div
                    style={{
                        background: "#e3f2fd",
                        padding: 12,
                        borderRadius: 6,
                        marginTop: 15,
                        marginBottom: 10,
                        fontSize: 14,
                        textAlign: "right",
                    }}
                >
                    {birthExplanation}
                </div>
            )}
            <label style={{ marginTop: 10, display: "block" }}>שנת לידה</label>
            <input
                type="number"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                style={{ width: "100%", padding: 10, marginTop: 6 }}
                disabled={isLoading}
            />

            {genderExplanation && (
                <div
                    style={{
                        background: "#e3f2fd",
                        padding: 12,
                        borderRadius: 6,
                        marginTop: 15,
                        marginBottom: 10,
                        fontSize: 14,
                        textAlign: "right",
                    }}
                >
                    {genderExplanation}
                </div>
            )}
            <label style={{ marginTop: 10, display: "block" }}>מגדר</label>
            <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                style={{ width: "100%", padding: 10, marginTop: 6 }}
                disabled={isLoading}
            >
                <option value="">בחר/י</option>
                {Array.isArray(genders) && genders.length > 0 ? (
                    genders.map((g) => (
                        <option key={g.nameHeb || g.nameEng} value={g.nameHeb || g.nameEng}>
                            {g.nameHeb || g.nameEng}
                        </option>
                    ))
                ) : (
                    <>
                        <option value="זכר">זכר</option>
                        <option value="נקבה">נקבה</option>
                        <option value="אחר">אחר</option>
                    </>
                )}
            </select>

            <div style={{ marginTop: 10, fontSize: 14, color: "#666" }}>
                שפה שנבחרה: <b>{languageLabel}</b>
            </div>

            <button
               
                disabled={isLoading || !nickname.trim() || !gender || !birthYear}
                onClick={() => onSubmit({ nickname: nickname.trim(), gender, birthYear })}
            >
                {isLoading ? "שומר…" : "המשך"}
            </button>
        </div>
    )
}

export default ProfileForm;