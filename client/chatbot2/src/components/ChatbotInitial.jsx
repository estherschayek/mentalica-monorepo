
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
  getOrganizations,
  getChatBotInitializeByOrganization,
  getTopics,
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
  SELECT_ORGANIZATION: "select_organization",
  USER_DECLARATION: "user_declaration",
  INTRODUCTION: "introduction",
  COMPLETE_PROFILE: "complete_profile",
  SELECT_TOPICS: "select_topics",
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
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [chatBotInitialize, setChatBotInitialize] = useState(null);
  const [userDeclarationAccepted, setUserDeclarationAccepted] = useState(false);
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);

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

          // Always check if user has completed all new steps in order:
          // 1. Organization selection
          // 2. User declaration (stored in chatBotInitialize)
          // 3. Introduction (shown)
          // 4. Profile completion
          // 5. Topic selection
          
          const hasOrganization = data.user.organizationId || userData.organizationId;
          const profileComplete = data.profileComplete === true || 
                                  (data.user.nickname && data.user.gender && data.user.birthYear);
          const hasSelectedTopic = data.user.selectedTopic || userData.selectedTopic;
          
          // If all steps are complete, go to ready
          if (hasOrganization && profileComplete && hasSelectedTopic) {
            setStep(STEPS.READY);
            onComplete?.({ userId, exists: true });
            return;
          }

          // Otherwise, start from the first incomplete step
          // Step 1: Organization selection
          if (!hasOrganization) {
            console.log("🔵 User needs to select organization, fetching organizations...");
            try {
              const orgsData = await getOrganizations();
              console.log("🔵 Organizations response in useEffect:", orgsData);
              
              let orgsList = null;
              if (orgsData?.success && orgsData?.data) {
                orgsList = orgsData.data;
              } else if (orgsData?.data && Array.isArray(orgsData.data)) {
                orgsList = orgsData.data;
              } else if (Array.isArray(orgsData)) {
                orgsList = orgsData;
              }
              
              if (orgsList && Array.isArray(orgsList) && orgsList.length > 0) {
                console.log("✅ Found organizations, going to SELECT_ORGANIZATION");
                setOrganizations(orgsList);
                setStep(STEPS.SELECT_ORGANIZATION);
              } else {
                console.log("⚠️ No organizations, going to COMPLETE_PROFILE");
          setStep(STEPS.COMPLETE_PROFILE);
              }
            } catch (orgError) {
              console.error("❌ Error fetching organizations in useEffect:", orgError);
              setStep(STEPS.COMPLETE_PROFILE);
            }
          return;
          }
          
          // Step 2-4: If has organization but needs to go through declaration/intro/profile
          // We'll need to fetch the chatbot initialize data to show declaration/intro
          if (hasOrganization && !profileComplete) {
            // Fetch chatbot initialize to get declaration/intro data
            try {
              const orgId = data.user.organizationId || userData.organizationId;
              const initDataResponse = await getChatBotInitializeByOrganization(orgId);
              if (initDataResponse?.success && initDataResponse?.data && initDataResponse.data.length > 0) {
                const initData = initDataResponse.data[0];
                setChatBotInitialize(initData);
                // Start from user declaration
                setStep(STEPS.USER_DECLARATION);
              } else {
                // If no init data, go to profile
                setStep(STEPS.COMPLETE_PROFILE);
              }
            } catch (initError) {
              console.error("❌ Error fetching chatbot initialize:", initError);
              setStep(STEPS.COMPLETE_PROFILE);
            }
            return;
          }
          
          // Step 5: If profile complete but no topic selected
          if (profileComplete && !hasSelectedTopic) {
            try {
              console.log("🔵 Profile complete but no topic, fetching topics...");
              const topicsData = await getTopics();
              console.log("🔵 Topics response in useEffect:", topicsData);
              
              // Handle different response structures
              let topicsList = null;
              if (topicsData?.success && topicsData?.data) {
                topicsList = topicsData.data;
              } else if (topicsData?.data && Array.isArray(topicsData.data)) {
                topicsList = topicsData.data;
              } else if (Array.isArray(topicsData)) {
                topicsList = topicsData;
              }
              
              if (topicsList && Array.isArray(topicsList) && topicsList.length > 0) {
                console.log("✅ Found topics, going to SELECT_TOPICS");
                setTopics(topicsList);
                setStep(STEPS.SELECT_TOPICS);
              } else {
                console.log("⚠️ No topics found, going to READY");
                setStep(STEPS.READY);
                onComplete?.({ userId, exists: true });
              }
            } catch (topicsError) {
              console.error("❌ Error fetching topics:", topicsError);
              setStep(STEPS.READY);
              onComplete?.({ userId, exists: true });
            }
            return;
          }
          
          // Fallback: go to profile completion
          setStep(STEPS.COMPLETE_PROFILE);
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

  // Fetch organizations when needed
  const fetchOrganizations = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getOrganizations();
      if (data?.success && data?.data) {
        setOrganizations(data.data);
      } else {
        throw new Error(data?.message || "Failed to fetch organizations");
      }
    } catch (e) {
      console.error(e);
      setError("לא הצלחתי לטעון את רשימת הארגונים");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch chatbot initialize data for selected organization
  const fetchChatBotInitialize = async (organizationId) => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getChatBotInitializeByOrganization(organizationId);
      if (data?.success && data?.data && data.data.length > 0) {
        // Get the first one (or handle multiple if needed)
        setChatBotInitialize(data.data[0]);
        return data.data[0];
      } else {
        throw new Error("No chatbot initialize data found for this organization");
      }
    } catch (e) {
      console.error(e);
      setError("לא הצלחתי לטעון את נתוני הארגון");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch topics
  const fetchTopics = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getTopics();
      console.log("🔵 Topics response:", data);
      if (data?.success && data?.data) {
        setTopics(data.data);
        return data.data; // Return the topics data
      } else {
        throw new Error(data?.message || "Failed to fetch topics");
      }
    } catch (e) {
      console.error("❌ Error fetching topics:", e);
      setError("לא הצלחתי לטעון את רשימת הנושאים");
      return []; // Return empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  // Handle organization selection
  const handleOrganizationSelect = async (organizationId) => {
    setError("");
    setIsLoading(true);
    try {
      const org = organizations.find(o => o._id === organizationId || o.id === organizationId);
      if (!org) {
        setError("ארגון לא נמצא");
        setIsLoading(false);
        return;
      }
      
      setSelectedOrganization(org);
      console.log("🔵 Selected organization:", org);
      
      // Fetch chatbot initialize data
      const initDataResponse = await getChatBotInitializeByOrganization(organizationId);
      console.log("📋 ChatBot Initialize response:", initDataResponse);
      
      if (initDataResponse?.success && initDataResponse?.data && initDataResponse.data.length > 0) {
        const initData = initDataResponse.data[0];
        setChatBotInitialize(initData);
        console.log("✅ ChatBot Initialize data:", initData);
        setUserData({ organizationId, organization: org });
        setStep(STEPS.USER_DECLARATION);
      } else {
        setError("לא נמצאו נתוני אתחול עבור הארגון שנבחר");
      }
    } catch (e) {
      console.error("❌ Error in handleOrganizationSelect:", e);
      setError("שגיאה בבחירת ארגון: " + (e.message || "שגיאה לא ידועה"));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle user declaration acceptance
  const handleUserDeclarationAccept = () => {
    console.log("🔵 handleUserDeclarationAccept called, accepted:", userDeclarationAccepted);
    if (userDeclarationAccepted) {
      console.log("✅ Moving to INTRODUCTION step");
      setStep(STEPS.INTRODUCTION);
    } else {
      console.log("⚠️ User declaration not accepted yet");
    }
  };

  // Handle introduction continue
  const handleIntroductionContinue = () => {
    setStep(STEPS.COMPLETE_PROFILE);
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
        // If profile is complete, check if they need to select organization/topics
        await fetchOrganizations();
        if (organizations.length > 0 && !userData.organizationId) {
          setStep(STEPS.SELECT_ORGANIZATION);
        } else {
          await fetchTopics();
          if (topics.length > 0 && !userData.selectedTopic) {
            setStep(STEPS.SELECT_TOPICS);
          } else {
        setStep(STEPS.READY);
        onComplete?.({ userId: data.user.id, exists: true });
          }
        }
        return;
      }

      // Profile incomplete - fetch organizations first
      await fetchOrganizations();
      if (organizations.length > 0) {
        setStep(STEPS.SELECT_ORGANIZATION);
      } else {
      setStep(STEPS.COMPLETE_PROFILE);
      }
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
        setIsLoading(false);
        return;
      }

      setUserData({ email });
      await Swal.fire({ icon: "success", title: "נשלח!", text: "שלחנו לך את קוד ה-UUID למייל." });

      // After sending email, fetch organizations and go to organization selection
      console.log("🔵 Fetching organizations after email sent...");
      try {
        const orgsData = await getOrganizations();
        console.log("🔵 Full organizations response:", JSON.stringify(orgsData, null, 2));
        console.log("🔵 Response type:", typeof orgsData);
        console.log("🔵 Response keys:", orgsData ? Object.keys(orgsData) : "null/undefined");
        
        // Check different possible response structures
        let orgsList = null;
        if (orgsData?.success && orgsData?.data) {
          orgsList = orgsData.data;
        } else if (orgsData?.data && Array.isArray(orgsData.data)) {
          orgsList = orgsData.data;
        } else if (Array.isArray(orgsData)) {
          orgsList = orgsData;
        }
        
        console.log("🔵 Extracted orgsList:", orgsList);
        console.log("🔵 Is array?", Array.isArray(orgsList));
        console.log("🔵 Length?", orgsList?.length);
        
        if (orgsList && Array.isArray(orgsList) && orgsList.length > 0) {
          console.log("✅ Found", orgsList.length, "organizations:", orgsList);
          setOrganizations(orgsList);
          setStep(STEPS.SELECT_ORGANIZATION);
        } else {
          console.log("⚠️ No organizations found or invalid response structure");
          console.log("   orgsList:", orgsList);
          console.log("   orgsList type:", typeof orgsList);
          // If no organizations, skip to profile completion
      setStep(STEPS.COMPLETE_PROFILE);
        }
      } catch (orgError) {
        console.error("❌ Error fetching organizations:", orgError);
        console.error("   Error details:", orgError.response?.data || orgError.message);
        console.error("   Error stack:", orgError.stack);
        setError("שגיאה בטעינת רשימת הארגונים: " + (orgError.message || "שגיאה לא ידועה"));
        // On error, still go to organization selection (user can retry) or skip to profile
        setStep(STEPS.COMPLETE_PROFILE);
      }
    } catch (e) {
      console.error("❌ Error in handleSendUuidEmail:", e);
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

    // After showing UUID, fetch organizations and go to organization selection
    setIsLoading(true);
    setError("");
    try {
      console.log("🔵 Fetching organizations after showing UUID...");
      const data = await getOrganizations();
      console.log("🔵 Full organizations response:", JSON.stringify(data, null, 2));
      
      // Check different possible response structures
      let orgsList = null;
      if (data?.success && data?.data) {
        orgsList = data.data;
      } else if (data?.data && Array.isArray(data.data)) {
        orgsList = data.data;
      } else if (Array.isArray(data)) {
        orgsList = data;
      }
      
      if (orgsList && Array.isArray(orgsList) && orgsList.length > 0) {
        console.log("✅ Found", orgsList.length, "organizations:", orgsList);
        setOrganizations(orgsList);
        setStep(STEPS.SELECT_ORGANIZATION);
      } else {
        console.log("⚠️ No organizations found or invalid response structure");
        console.log("   Response keys:", Object.keys(data || {}));
        console.log("   orgsList:", orgsList);
        // If no organizations, skip to profile completion
    setStep(STEPS.COMPLETE_PROFILE);
      }
    } catch (e) {
      console.error("❌ Error fetching organizations:", e);
      console.error("   Error details:", e.response?.data || e.message);
      setError("שגיאה בטעינת ארגונים: " + (e.message || "שגיאה לא ידועה"));
      // If error, skip to profile completion
      setStep(STEPS.COMPLETE_PROFILE);
    } finally {
      setIsLoading(false);
    }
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

      // After profile completion, fetch topics and go to topic selection
      const topicsList = await fetchTopics();
      console.log("🔵 Topics fetched after profile:", topicsList);
      if (topicsList && Array.isArray(topicsList) && topicsList.length > 0) {
        console.log("✅ Found topics, going to SELECT_TOPICS");
        setStep(STEPS.SELECT_TOPICS);
      } else {
        console.log("⚠️ No topics found, going to READY");
        // If no topics, go to ready
      setStep(STEPS.READY);
      onComplete?.({ userId, exists: true });
      }
    } catch (e) {
      console.error(e);
      setError("שגיאה בשמירת פרופיל");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === STEPS.LOADING) return <div style={{ direction: "rtl" }}>טוען…</div>;

  // Debug: Log current step
  console.log("🔵 Current step:", step, "organizations:", organizations.length, "chatBotInitialize:", !!chatBotInitialize);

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

      {step === STEPS.SELECT_ORGANIZATION && (
        <SelectOrganization
          isLoading={isLoading}
          organizations={organizations}
          onSelect={handleOrganizationSelect}
        />
      )}

      {step === STEPS.USER_DECLARATION && (
        <UserDeclaration
          isLoading={isLoading}
          userDeclaration={chatBotInitialize?.userDeclaration || ""}
          accepted={userDeclarationAccepted}
          onAcceptChange={setUserDeclarationAccepted}
          onContinue={handleUserDeclarationAccept}
        />
      )}

      {step === STEPS.INTRODUCTION && (
        <Introduction
          isLoading={isLoading}
          introduction={chatBotInitialize?.introduction || ""}
          onContinue={handleIntroductionContinue}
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
          anonymousExplanation={chatBotInitialize?.anonymousExplanation}
          birthExplanation={chatBotInitialize?.birthExplanation}
          genderExplanation={chatBotInitialize?.genderExplanation}
          onSubmit={handleCompleteProfile}
        />
      )}

      {step === STEPS.SELECT_TOPICS && (
        <SelectTopics
          isLoading={isLoading}
          topics={topics}
          selectedTopic={selectedTopic}
          onSelect={setSelectedTopic}
          onContinue={() => {
            setUserData({ selectedTopic });
            setStep(STEPS.READY);
            const userId = useChatStore.getState().userData.userId;
            onComplete?.({ userId, exists: true });
          }}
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

function SelectOrganization({ isLoading, organizations, onSelect }) {
  console.log("🔵 SelectOrganization rendered, organizations:", organizations);
  
  return (
    <>
      <h2>בחר/י ארגון</h2>
      {organizations.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          אין ארגונים זמינים
          <div style={{ marginTop: 10, fontSize: 12, color: "#999" }}>
            טוען ארגונים...
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {organizations.map((org) => {
            const orgId = org._id || org.id;
            const orgName = org.nameHeb || org.nameEng || "ארגון ללא שם";
            console.log("🔵 Rendering org:", orgId, orgName);
            return (
              <button
                key={orgId}
                onClick={() => {
                  console.log("🔵 Organization clicked:", orgId, orgName);
                  onSelect(orgId);
                }}
                disabled={isLoading}
                style={{ 
                  padding: 15, 
                  textAlign: "right",
                  fontSize: 16,
                  cursor: isLoading ? "not-allowed" : "pointer",
                }}
              >
                {orgName}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

function UserDeclaration({ isLoading, userDeclaration, accepted, onAcceptChange, onContinue }) {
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
      <h2>הצהרת משתמש</h2>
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
      >
        {isLoading ? "טוען…" : "המשך"}
      </button>
    </>
  );
}

function Introduction({ isLoading, introduction, onContinue }) {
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
  );
}

function CompleteProfileForm({
  isLoading,
  initial,
  languageLabel,
  anonymousExplanation,
  birthExplanation,
  genderExplanation,
  onSubmit,
}) {
  const [nickname, setNickname] = useState(initial.nickname);
  const [gender, setGender] = useState(initial.gender);
  const [birthYear, setBirthYear] = useState(initial.birthYear);

  return (
    <>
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
        <option value="זכר">זכר</option>
        <option value="נקבה">נקבה</option>
        <option value="אחר">אחר</option>
      </select>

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

function SelectTopics({ isLoading, topics, selectedTopic, onSelect, onContinue }) {
  console.log("🔵 SelectTopics rendered, topics:", topics, "selectedTopic:", selectedTopic);
  
  // Flatten topics - topics come as array of {topic: string, subTopics: string[]}
  const allTopics = topics.flatMap((topicObj) => {
    if (typeof topicObj === 'string') {
      return [topicObj];
    }
    const mainTopic = topicObj.topic;
    const subTopics = Array.isArray(topicObj.subTopics) ? topicObj.subTopics : [];
    // Return main topic and all sub-topics
    return [mainTopic, ...subTopics].filter(Boolean);
  });

  console.log("🔵 Flattened allTopics:", allTopics);

  return (
    <>
      <h2>בחר/י נושא</h2>
      {allTopics.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          אין נושאים זמינים
          <div style={{ marginTop: 10, fontSize: 12, color: "#999" }}>
            Topics array length: {topics.length}
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gap: 10, marginBottom: 15 }}>
            {allTopics.map((topicName, idx) => {
              const isSelected = selectedTopic === topicName;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    console.log("🔵 Topic clicked:", topicName);
                    onSelect(topicName);
                  }}
                  disabled={isLoading}
                  style={{
                    padding: 15,
                    textAlign: "right",
                    background: isSelected ? "#4CAF50" : "#f5f5f5",
                    color: isSelected ? "white" : "black",
                    border: isSelected ? "2px solid #4CAF50" : "2px solid transparent",
                    borderRadius: 8,
                    cursor: isLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {topicName}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              console.log("🔵 Continue clicked, selectedTopic:", selectedTopic);
              onContinue();
            }}
            disabled={isLoading || !selectedTopic}
            style={{ marginTop: 10 }}
          >
            {isLoading ? "טוען…" : "המשך"}
          </button>
        </>
      )}
    </>
  );
}
