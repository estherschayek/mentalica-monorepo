
import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import useChatStore from "../stores/chatStore";
import {
  initAuth,
  generateUUID,
  sendUUIDByEmail,
  loginWithUUID,
  completeProfile,
  updateProfile,
} from "../api/authApi";

const LS_KEY = "mentalica_uuid";
const getLocalUUID = () => localStorage.getItem(LS_KEY) || "";
const setLocalUUID = (uuid) => localStorage.setItem(LS_KEY, uuid || "");

const STEPS = {
  LOADING: "loading",
  SELECT_LANGUAGE: "select_language",
  NEW_OR_EXISTING: "new_or_existing",
  ENTER_UUID: "enter_uuid",
  UUID_DELIVERY: "uuid_delivery",
  COMPLETE_PROFILE: "complete_profile",
  READY: "ready",
};

export default function ChatbotInitial({ onComplete }) {
  const { getUserData, setUserData } = useChatStore();
  const userData = getUserData();

  const LANGS = useMemo(
    () => [
      { code: "he", label: "עברית" },
      { code: "en", label: "English" },
      { code: "ar", label: "العربية" },
      { code: "ru", label: "Русский" },
    ],
    []
  );

  const [step, setStep] = useState(STEPS.LOADING);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const uuid = (userData.uuid || getLocalUUID()).trim();

  // 0) identify on load
  useEffect(() => {
    (async () => {
      try {
        // אם אין UUID בכלל -> מתחילים מבחירת שפה
        if (!uuid) {
          setStep(STEPS.SELECT_LANGUAGE);
          return;
        }

        const data = await initAuth(uuid);

        if (data?.success && data?.exists && data?.user) {
          const u = String(data.user.uuid || uuid).trim();
          const userId = data.user.id || data.user._id;

          const preferredLanguage =
            data.user.preferredLanguage ||
            (Array.isArray(data.user.languages) && data.user.languages[0]) ||
            userData.language ||
            "he";

          setLocalUUID(u);
          setUserData({
            uuid: u,
            userId,
            email: data.user.email || "",
            fullName: data.user.fullName || "",
            nickname: data.user.nickname || "",
            gender: data.user.gender || "",
            birthYear: data.user.birthYear || "",
            language: preferredLanguage,
            languages: data.user.languages?.length
              ? data.user.languages
              : [preferredLanguage],
          });

          // אם הפרופיל מלא -> ממשיכים (בגיט זה אמור להוביל לטופיקים)
          if (data.nextStep === "topic" || data.profileComplete === true) {
            setStep(STEPS.READY);
            onComplete?.({ userId, exists: true });
            return;
          }

          // חסר פרופיל -> משלימים
          setStep(STEPS.COMPLETE_PROFILE);
          return;
        }

        // לא זוהה UUID -> שואלים שפה
        setStep(STEPS.SELECT_LANGUAGE);
      } catch (e) {
        console.error(e);
        setStep(STEPS.SELECT_LANGUAGE);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // תמיד אפשר לערוך פרופיל (אחרי שיש UUID)
  const openEditProfilePopup = async () => {
    const current = useChatStore.getState().userData;
    const u = (current.uuid || getLocalUUID()).trim();
    if (!u) return;

    const html = `
      <div style="text-align:right; direction:rtl;">
        <label style="display:block; font-weight:bold; margin-top:8px;">כינוי</label>
        <input id="p_nickname" class="swal2-input" value="${current.nickname || ""}" />

        <label style="display:block; font-weight:bold; margin-top:8px;">מגדר</label>
        <select id="p_gender" class="swal2-select" style="width:85%;">
          <option value="">בחר/י</option>
          <option value="זכר" ${current.gender === "זכר" ? "selected" : ""}>זכר</option>
          <option value="נקבה" ${current.gender === "נקבה" ? "selected" : ""}>נקבה</option>
          <option value="אחר" ${current.gender === "אחר" ? "selected" : ""}>אחר</option>
        </select>

        <label style="display:block; font-weight:bold; margin-top:8px;">שנת לידה</label>
        <input id="p_birthYear" type="number" class="swal2-input" value="${current.birthYear || ""}" />

        <label style="display:block; font-weight:bold; margin-top:8px;">שפה</label>
        <select id="p_language" class="swal2-select" style="width:85%;">
          ${LANGS.map(
            (l) =>
              `<option value="${l.code}" ${
                (current.language || "he") === l.code ? "selected" : ""
              }>${l.label}</option>`
          ).join("")}
        </select>
      </div>
    `;

    const result = await Swal.fire({
      title: "עריכת פרטים",
      html,
      showCancelButton: true,
      confirmButtonText: "שמור",
      cancelButtonText: "ביטול",
      preConfirm: () => {
        const nickname = document.getElementById("p_nickname")?.value?.trim();
        const gender = document.getElementById("p_gender")?.value;
        const birthYearRaw = document.getElementById("p_birthYear")?.value || "";
        const birthYear = birthYearRaw ? parseInt(birthYearRaw, 10) : null;
        const language = document.getElementById("p_language")?.value;

        if (!nickname || !gender || !birthYear || !language) {
          Swal.showValidationMessage("אנא מלא/י כינוי, מגדר, שנת לידה ושפה");
          return false;
        }
        return { nickname, gender, birthYear, language };
      },
    });

    if (!result.isConfirmed) return;

    setIsLoading(true);
    setError("");
    try {
      const saved = await updateProfile({
        uuid: u,
        nickname: result.value.nickname,
        gender: result.value.gender,
        birthYear: result.value.birthYear,
        language: result.value.language,
        languages: [result.value.language],
      });

      if (!saved?.success || !saved?.user) {
        setError(saved?.message || "עדכון פרופיל נכשל");
        return;
      }

      const preferredLanguage =
        saved.user.preferredLanguage ||
        (Array.isArray(saved.user.languages) && saved.user.languages[0]) ||
        result.value.language;

      setUserData({
        nickname: saved.user.nickname || result.value.nickname,
        gender: saved.user.gender || result.value.gender,
        birthYear: saved.user.birthYear || result.value.birthYear,
        language: preferredLanguage,
        languages: saved.user.languages?.length
          ? saved.user.languages
          : [preferredLanguage],
      });

      Swal.fire({ icon: "success", title: "עודכן", timer: 1000, showConfirmButton: false });
    } catch (e) {
      console.error(e);
      setError("שגיאה בעדכון פרופיל");
    } finally {
      setIsLoading(false);
    }
  };

  const selectLanguage = (lang) => {
    setError("");
    setUserData({ language: lang, languages: [lang] });
    setStep(STEPS.NEW_OR_EXISTING);
  };

  const chooseExisting = () => {
    setError("");
    setStep(STEPS.ENTER_UUID);
  };

  const chooseNew = async () => {
    setError("");
    setIsLoading(true);
    try {
      const data = await generateUUID();
      if (!data?.uuid) throw new Error("No uuid");

      setLocalUUID(data.uuid);
      setUserData({ uuid: data.uuid });
      setStep(STEPS.UUID_DELIVERY);
    } catch (e) {
      console.error(e);
      setError("לא הצלחתי ליצור UUID חדש");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginWithUUID = async (inputUuid) => {
    setIsLoading(true);
    setError("");
    try {
      const clean = String(inputUuid || "").trim();
      const data = await loginWithUUID(clean);

      if (!data?.success || !data?.user?.id) {
        setError(data?.message || "UUID לא נמצא");
        return;
      }

      setLocalUUID(data.user.uuid);

      const preferredLanguage =
        data.user.preferredLanguage ||
        (Array.isArray(data.user.languages) && data.user.languages[0]) ||
        userData.language ||
        "he";

      setUserData({
        uuid: data.user.uuid,
        userId: data.user.id,
        email: data.user.email || "",
        fullName: data.user.fullName || "",
        nickname: data.user.nickname || "",
        gender: data.user.gender || "",
        birthYear: data.user.birthYear || "",
        language: preferredLanguage,
        languages: data.user.languages?.length ? data.user.languages : [preferredLanguage],
      });

      if (data.nextStep === "topic" || data.profileComplete === true) {
        setStep(STEPS.READY);
        onComplete?.({ userId: data.user.id, exists: true });
        return;
      }

      setStep(STEPS.COMPLETE_PROFILE);
    } catch (e) {
      console.error(e);
      setError("שגיאת תקשורת עם השרת");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendUuidEmail = async (email) => {
    setIsLoading(true);
    setError("");
    try {
      const u = (useChatStore.getState().userData.uuid || getLocalUUID()).trim();
      if (!u) throw new Error("missing uuid");

      const data = await sendUUIDByEmail({ email, uuid: u });
      if (!data?.success) {
        setError(data?.message || "שליחת המייל נכשלה");
        return;
      }

      setUserData({ email });
      await Swal.fire({ icon: "success", title: "נשלח!", text: "שלחנו לך את קוד ה-UUID למייל." });

      setStep(STEPS.COMPLETE_PROFILE);
    } catch (e) {
      console.error(e);
      setError("שליחת המייל נכשלה");
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowUuidOnScreen = async () => {
    const u = (useChatStore.getState().userData.uuid || getLocalUUID()).trim();
    await Swal.fire({
      title: "זה ה-UUID שלך",
      html: `
        <div style="direction:ltr; font-size:22px; font-weight:bold; padding:10px; background:#f5f5f5; border-radius:8px;">
          ${u}
        </div>
        <div style="margin-top:10px; font-size:13px; color:#666;">
          שמרי אותו כדי להתחבר שוב בעתיד.
        </div>
      `,
      confirmButtonText: "המשך",
    });

    setStep(STEPS.COMPLETE_PROFILE);
  };

  const handleCompleteProfile = async ({ nickname, gender, birthYear }) => {
    setIsLoading(true);
    setError("");
    try {
      const state = useChatStore.getState().userData;
      const u = (state.uuid || getLocalUUID()).trim();
      if (!u) throw new Error("missing uuid");

      const fullName = state.fullName?.trim() || nickname?.trim() || "User";

      const payload = {
        uuid: u,
        fullName,
        nickname,
        gender,
        birthYear: Number(birthYear),
        language: state.language || "he",
        languages: [state.language || "he"],
        email: state.email || undefined,
      };

      const data = await completeProfile(payload);

      if (!data?.success || !data?.user) {
        setError(data?.message || "שמירת פרופיל נכשלה");
        return;
      }

      const userId = data.user.id || data.user._id;
      const preferredLanguage =
        data.user.preferredLanguage ||
        (Array.isArray(data.user.languages) && data.user.languages[0]) ||
        state.language ||
        "he";

      setUserData({
        uuid: u,
        userId,
        fullName: data.user.fullName || fullName,
        nickname: data.user.nickname || nickname,
        gender: data.user.gender,
        birthYear: data.user.birthYear,
        language: preferredLanguage,
        languages: data.user.languages?.length ? data.user.languages : [preferredLanguage],
      });

      setStep(STEPS.READY);
      onComplete?.({ userId, exists: true });
    } catch (e) {
      console.error(e);
      setError("שגיאה בשמירת פרופיל");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === STEPS.LOADING) return <div style={{ direction: "rtl" }}>טוען…</div>;

  return (
    <div style={{ direction: "rtl", maxWidth: 520, margin: "0 auto", padding: 16 }}>
      {(userData.uuid || getLocalUUID()) && step !== STEPS.SELECT_LANGUAGE && (
        <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 10 }}>
          <button onClick={openEditProfilePopup} disabled={isLoading}>
            ⚙️ עריכת פרטים
          </button>
        </div>
      )}

      {error && (
        <div style={{ background: "#ffecec", border: "1px solid #ffb3b3", padding: 10, borderRadius: 8 }}>
          {error}
        </div>
      )}

      {step === STEPS.SELECT_LANGUAGE && (
        <>
          <h2>באיזו שפה נוח לך לדבר?</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => selectLanguage(l.code)} disabled={isLoading}>
                {l.label}
              </button>
            ))}
          </div>
        </>
      )}

      {step === STEPS.NEW_OR_EXISTING && (
        <>
          <h2>האם השתמשת כאן בעבר?</h2>
          <div style={{ display: "grid", gap: 10 }}>
            <button onClick={chooseNew} disabled={isLoading}>
              {isLoading ? "יוצר UUID…" : "אני משתמש/ת חדש/ה"}
            </button>
            <button onClick={chooseExisting} disabled={isLoading}>
              יש לי UUID
            </button>
          </div>
        </>
      )}

      {step === STEPS.ENTER_UUID && <EnterUUID isLoading={isLoading} onSubmit={handleLoginWithUUID} />}

      {step === STEPS.UUID_DELIVERY && (
        <UuidDelivery
          isLoading={isLoading}
          uuid={userData.uuid || getLocalUUID()}
          onSendEmail={handleSendUuidEmail}
          onShowOnScreen={handleShowUuidOnScreen}
        />
      )}

      {step === STEPS.COMPLETE_PROFILE && (
        <CompleteProfileForm
          isLoading={isLoading}
          initial={{
            nickname: userData.nickname || "",
            gender: userData.gender || "",
            birthYear: userData.birthYear || "",
          }}
          languageLabel={LANGS.find((x) => x.code === (userData.language || "he"))?.label}
          onSubmit={handleCompleteProfile}
        />
      )}

      {step === STEPS.READY && (
        <>
          <h2>מעולה, אפשר להמשיך 👌</h2>
          <div style={{ marginTop: 10, fontSize: 14, color: "#555" }}>
            UUID: <span style={{ direction: "ltr" }}>{userData.uuid || getLocalUUID()}</span>
          </div>
        </>
      )}
    </div>
  );
}

function EnterUUID({ isLoading, onSubmit }) {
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

function UuidDelivery({ isLoading, uuid, onSendEmail, onShowOnScreen }) {
  const [wantEmail, setWantEmail] = useState(null);
  const [email, setEmail] = useState("");

  return (
    <>
      <h2>רוצה שנשלח לך את ה-UUID למייל?</h2>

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

function CompleteProfileForm({ isLoading, initial, languageLabel, onSubmit }) {
  const [nickname, setNickname] = useState(initial.nickname);
  const [gender, setGender] = useState(initial.gender);
  const [birthYear, setBirthYear] = useState(initial.birthYear);

  return (
    <>
      <h2>כמה פרטים קצרים ונמשיך</h2>

      <label>כינוי</label>
      <input
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        style={{ width: "100%", padding: 10, marginTop: 6 }}
        disabled={isLoading}
      />

      <label style={{ marginTop: 10, display: "block" }}>מגדר</label>
      <select
        value={gender}
        onChange={(e) => setGender(e.target.value)}
        style={{ width: "100%", padding: 10, marginTop: 6 }}
        disabled={isLoading}
      >
        <option value="">בחר/י</option>
        <option value="זכר">זכר</option>
        <option value="נקבה">נקבה</option>
        <option value="אחר">אחר</option>
      </select>

      <label style={{ marginTop: 10, display: "block" }}>שנת לידה</label>
      <input
        type="number"
        value={birthYear}
        onChange={(e) => setBirthYear(e.target.value)}
        style={{ width: "100%", padding: 10, marginTop: 6 }}
        disabled={isLoading}
      />

      <div style={{ marginTop: 10, fontSize: 14, color: "#666" }}>
        שפה שנבחרה: <b>{languageLabel}</b>
      </div>

      <button
        style={{ marginTop: 12 }}
        disabled={isLoading || !nickname.trim() || !gender || !birthYear}
        onClick={() => onSubmit({ nickname: nickname.trim(), gender, birthYear })}
      >
        {isLoading ? "שומר…" : "המשך"}
      </button>
    </>
  );
}
