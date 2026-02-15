import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import "../../styles/chatbot.css";
import useChatStore from "../../stores/chatStore";
import { useWebSocketEarly } from "../../hooks/useWebSocketEarly";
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
  getLanguagesGendersFormData,
  updateUserDeclaration,
} from "../../api/authApi";

import UuidDelivery from "../../components/Uuid/UuidDelivery";
import EnterUuid from "../../components/Uuid/EnterUuid";
import SelectTopics from "../../components/SelectTopics/SelectTopics";
import ProfileForm from "../../components/ProfileForm/ProfileForm";
import Introduction from "../../components/Introduction/Introduction";
import UserDeclaration from "../../components/UserDeclaration/UserDeclaration";
import SelectOrganization from "../../components/SelectOrganization/SelectOrganization";
import IntroKnownClient from "../../components/IntroKnownClient/IntroKnownClient";
import FlowChatPage from "../FlowChatPage/FlowChatPage";
import logo from "@commonClient/assets/logo.svg";
import editProfile from "../../assets/icons/profile.gif";

const LS_KEY = "mentalica_uuid";
const getLocalUUID = () => localStorage.getItem(LS_KEY) || "";
const setLocalUUID = (uuid) => localStorage.setItem(LS_KEY, uuid || "");

const STEPS = {
  LOADING: "loading",
  SELECT_LANGUAGE: "select_language",
  NEW_OR_EXISTING: "new_or_existing",
  ENTER_UUID: "enter_uuid",
  UUID_DELIVERY: "uuid_delivery",
  // SELECT_ORGANIZATION: "select_organization",
  USER_DECLARATION: "user_declaration",
  INTRODUCTION: "introduction",
  INTRODUCTION_KNOWN_CLIENT: "introduction_known_client",
  COMPLETE_PROFILE: "complete_profile",
  SELECT_TOPICS: "select_topics",
  READY: "ready",
};

export default function ChatbotInitial({ onComplete }) {
  const { getUserData, setUserData } = useChatStore();
  const userData = getUserData();

  const [step, setStep] = useState(STEPS.LOADING);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [chatBotInitialize, setChatBotInitialize] = useState(null);
  const [userDeclarationAccepted, setUserDeclarationAccepted] = useState(false);
  const [topics, setTopics] = useState([]);
  const [selectedMainTopic, setSelectedMainTopic] = useState(null);
  const [selectedSubTopic, setSelectedSubTopic] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [genders, setGenders] = useState([]);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [stepHistory, setStepHistory] = useState([]);
  const isGoingBackRef = React.useRef(false);
  const didInitRef = React.useRef(false);

  const uuid = (userData.uuid || getLocalUUID()).trim();

  // Connect WebSocket early (as soon as we have UUID)
  const {
    isConnected: wsConnected,
    isConnecting: wsConnecting,
    guidance,
    sendOnboardingEvent,
    clearGuidance,
  } = useWebSocketEarly(uuid, userData.userId, !!uuid);

  // Send onboarding events to WebSocket
  useEffect(() => {
    if (!wsConnected || !uuid) return;

    // Send step change events
    const eventType = `step_${step}`;
    sendOnboardingEvent(eventType, {
      step,
      userId: userData.userId,
      timestamp: new Date().toISOString(),
    });
  }, [step, wsConnected, uuid, userData.userId, sendOnboardingEvent]);

  useEffect(() => {
    if (step === STEPS.LOADING || step === STEPS.READY) return;
    if (isGoingBackRef.current) {
      isGoingBackRef.current = false;
      return;
    }
    setStepHistory((prev) => {
      if (prev[prev.length - 1] === step) return prev;
      return [...prev, step];
    });
  }, [step]);

  const BACK_ALLOWED_STEPS = new Set([
    STEPS.SELECT_LANGUAGE,
    STEPS.NEW_OR_EXISTING,
    STEPS.ENTER_UUID,
    STEPS.UUID_DELIVERY,
    // STEPS.SELECT_ORGANIZATION,
    STEPS.USER_DECLARATION,
    STEPS.INTRODUCTION,
    STEPS.INTRODUCTION_KNOWN_CLIENT,
    STEPS.COMPLETE_PROFILE,
  ]);

  const canGoBack = BACK_ALLOWED_STEPS.has(step) && stepHistory.length > 1;
  const showHeader = step !== STEPS.READY && step !== STEPS.SELECT_LANGUAGE;
  const showEditProfile = [
    STEPS.INTRODUCTION_KNOWN_CLIENT,
    STEPS.SELECT_TOPICS,
    STEPS.READY,
  ].includes(step);
  const headerHeight = 96;

  const handleGoBack = () => {
    if (!canGoBack) return;
    setError("");
    setIsLoading(false);
    setStepHistory((prev) => {
      if (prev.length <= 1) return prev;
      const nextHistory = prev.slice(0, -1);
      const prevStep = nextHistory[nextHistory.length - 1];
      isGoingBackRef.current = true;
      setStep(prevStep);
      return nextHistory;
    });
  };

  // 0) identify on load
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    (async () => {
      try {
        // אם אין UUID בכלל -> מתחילים מבחירת שפה
        if (!uuid) {
          setStep(STEPS.SELECT_LANGUAGE);
          return;
        }

        const data = await initAuth(uuid);
        console.log("👤 User Data from Server:", data.user);

        if (data?.success && data?.exists && data?.user) {
          const organizationId =
            data.user.organizationId || userData.organizationId;
          let initializedData = null;
          console.log("organisationId", organizationId);
          // Create a local variable to hold the fetched data
          // 2. Fetch the content (declaration text) FIRST
          if (organizationId) {
            const initDataResponse =
              await getChatBotInitializeByOrganization(organizationId);
            console.log("Full API Response:", initDataResponse);
            if (
              initDataResponse?.success &&
              initDataResponse?.data?.length > 0
            ) {
              initializedData = initDataResponse.data[0];
              console.log("The object we are using:", initializedData);
              setChatBotInitialize(initDataResponse.data[0]);
            }
          }

          // 1. Correct syntax and check for declaration
          if (!data.user.userDeclaration) {
            // We only move to the declaration step IF we actually have the text to show
            if (!initializedData?.userDeclaration) {
              console.log(initializedData);
              console.error("No declaration text found in initialization data");
              // Optional: handle error if text is missing from DB
            }
            // 2. Await the alert so the user actually sees it
            await Swal.fire({
              title: "הצהרת המשתמש",
              text: "הנך צריך לאשר את ההצהרה כדי להמשיך",
              icon: "info",
              confirmButtonText: "אישור",
            });

            // 3. Set the step and RETURN so the rest of the function doesn't run
            setStep(STEPS.USER_DECLARATION);
            return;
          }
          if (
            !data.user.nickname ||
            !data.user.gender ||
            !data.user.birthYear
          ) {
            setStep(STEPS.COMPLETE_PROFILE);
            await Swal.fire({
              title: "הצהרת המשתמש",
              text: "הנך צריך למלא את הפרופיל כדי להמשיך",
              icon: "info",
              confirmButtonText: "אישור",
            });
            return;
          }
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
            email: data.user.email || undefined,
            fullName: data.user.fullName || "",
            nickname: data.user.nickname || "",
            gender: data.user.gender || "",
            birthYear: data.user.birthYear || "",
            language: preferredLanguage,
            languages: data.user.languages?.length
              ? data.user.languages
              : [preferredLanguage],
            organizationId: "694cef177003323105486fa4",
            organization:
              data.user.organization || userData.organization || null,
            userDeclaration:
              data.user.userDeclaration || userData.userDeclaration,
          });

          // Send user authenticated event via WebSocket
          if (wsConnected) {
            sendOnboardingEvent("user_authenticated", {
              userId,
              uuid: u,
              isExistingUser: true,
            });
          }

          // For existing users (who already have UUID), skip onboarding and go directly to topic selection
          const hasSelectedTopic =
            data.user.selectedTopic ||
            userData.selectedTopic ||
            data.user.selectedMainTopic ||
            userData.selectedMainTopic ||
            data.user.selectedSubTopic ||
            userData.selectedSubTopic;

          // If user already has a topic selected, go to ready
          if (hasSelectedTopic) {
            console.log("✅ Existing user with topic selected, going to READY");
            setStep(STEPS.READY);
            onComplete?.({ userId, exists: true });
            return;
          }

          // Otherwise, show introduction to known client for existing users
          console.log("🔵 Existing user, showing introduction...");
          try {
            // Check if user has organizationId to fetch chatBotInitialize data
            const organizationId =
              data.user.organizationId || userData.organizationId;

            if (organizationId) {
              console.log(
                "🔵 Fetching chatBotInitialize for organization:",
                organizationId,
              );
              const initDataResponse =
                await getChatBotInitializeByOrganization(organizationId);

              if (
                initDataResponse?.success &&
                initDataResponse?.data &&
                initDataResponse.data.length > 0
              ) {
                const initData = initDataResponse.data[0];
                console.log("✅ ChatBot Initialize data loaded:", initData);
                console.log("🔵 isKnownClient field:", initData.isKnownClient);
                console.log("🔵 Full initData keys:", Object.keys(initData));
                setChatBotInitialize(initData);
              } else {
                console.log(
                  "⚠️ No ChatBot Initialize data found for organization",
                );
                console.log("   Response:", initDataResponse);
              }
            } else {
              console.log("⚠️ No organizationId found for existing user");
            }

            // Set step to show introduction to known client
            // Topics will be fetched when user clicks continue
            setStep(STEPS.INTRODUCTION_KNOWN_CLIENT);
          } catch (initError) {
            console.error("❌ Error fetching chatBotInitialize:", initError);
            // Still show the introduction step even if fetch fails
            setStep(STEPS.INTRODUCTION_KNOWN_CLIENT);
          }

          return;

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

  useEffect(() => {
    fetchLanguagesAndGenders();
  }, []);

  useEffect(() => {
    if (organizations.length > 0) {
      handleOrganizationSelect("694cef177003323105486fa4");
    }
  }, [organizations]);

  // תמיד אפשר לערוך פרופיל (אחרי שיש UUID)
  const openEditProfilePopup = async () => {
    const current = useChatStore.getState().userData;
    const u = (current.uuid || getLocalUUID()).trim();
    if (!u) return;

    const resolvedGenders = genders.length
      ? genders
      : [{ nameHeb: "זכר" }, { nameHeb: "נקבה" }, { nameHeb: "אחר" }];

    const resolvedLanguages = languages.length
      ? languages
      : [
          { nameHeb: "עברית" },
          { nameHeb: "English" },
          { nameHeb: "العربية" },
          { nameHeb: "Русский" },
        ];

    const html = `
      <div style="text-align:right; direction:rtl;">
        <label style="display:block; font-weight:bold; margin-top:8px;">כינוי</label>
        <input id="p_nickname" class="swal2-input" value="${current.nickname || ""}" />

        <label style="display:block; font-weight:bold; margin-top:8px;">מגדר</label>
        <select id="p_gender" class="swal2-select" style="width:85%;">
          <option value="">בחר/י</option>
          ${resolvedGenders
            .map(
              (g) =>
                `<option value="${g.nameHeb}" ${
                  (current.gender || "") === g.nameHeb ? "selected" : ""
                }>${g.nameHeb}</option>`,
            )
            .join("")}
        </select>

        <label style="display:block; font-weight:bold; margin-top:8px;">שנת לידה</label>
        <input id="p_birthYear" type="number" class="swal2-input" value="${current.birthYear || ""}" />

        <label style="display:block; font-weight:bold; margin-top:8px;">שפה</label>
        <select id="p_language" class="swal2-select" style="width:85%;">
          ${resolvedLanguages
            .map(
              (l) =>
                `<option value="${l.nameHeb}" ${
                  (current.language || "") === l.nameHeb ? "selected" : ""
                }>${l.nameHeb}</option>`,
            )
            .join("")}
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
        const birthYearRaw =
          document.getElementById("p_birthYear")?.value || "";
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

      Swal.fire({
        icon: "success",
        title: "עודכן",
        timer: 1000,
        showConfirmButton: false,
      });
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
      const data = await generateUUID({
        organizationId:
          useChatStore.getState().userData.organizationId || undefined,
      });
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
        throw new Error(
          "No chatbot initialize data found for this organization",
        );
      }
    } catch (e) {
      console.error(e);
      setError("לא הצלחתי לטעון את נתוני הארגון");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLanguagesAndGenders = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getLanguagesGendersFormData();
      console.log("🔵 Languages and genders response:", data);
      if (data?.success && data?.data) {
        const nextLanguages = Array.isArray(data.data.languages)
          ? data.data.languages
          : [];
        const nextGenders = Array.isArray(data.data.genders)
          ? data.data.genders
          : [];
        setLanguages(nextLanguages);
        setGenders(nextGenders);
        console.log("✅ Languages fetched:", data.data.languages);
        console.log("✅ Genders fetched:", data.data.genders);
        return { languages: nextLanguages, genders: nextGenders };
      } else {
        throw new Error(data?.message || "Failed to fetch languages/genders");
      }
    } catch (e) {
      console.error(e);
      setError("לא הצלחתי לטעון את רשימת השפות והמגדרים");
      return { languages: [], genders: [] };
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

      // Handle different response structures - topics might be in data.topics or data.data.topics
      let topicsList = null;
      if (data?.success && data?.data) {
        topicsList = data.data.topics || data.data;
      } else if (data?.data && Array.isArray(data.data)) {
        topicsList = data.data;
      } else if (Array.isArray(data)) {
        topicsList = data;
      }

      if (topicsList && Array.isArray(topicsList) && topicsList.length > 0) {
        console.log("✅ Setting topics:", topicsList);
        setTopics(topicsList);
        return topicsList; // Return the topics data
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
      const org = organizations.find(
        (o) => o._id === organizationId || o.id === organizationId,
      );
      console.log(org);
      if (!org) {
        setError("ארגון לא נמצא");
        setIsLoading(false);
        return;
      }

      setSelectedOrganization(org);
      console.log("🔵 Selected organization:", org);

      // Fetch chatbot initialize data
      const initDataResponse =
        await getChatBotInitializeByOrganization(organizationId);
      console.log("📋 ChatBot Initialize response:", initDataResponse);

      if (
        initDataResponse?.success &&
        initDataResponse?.data &&
        initDataResponse.data.length > 0
      ) {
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
  const handleUserDeclarationAccept = async () => {
    console.log(
      "🔵 handleUserDeclarationAccept called, accepted:",
      userDeclarationAccepted,
    );
    const u = String(uuid).trim();
    const currentOrganizationId =
      useChatStore.getState().userData.organizationId;
    const payload = {
      uuid: u,
      userDeclaration: userDeclarationAccepted,
      organizationId: currentOrganizationId || undefined,
    };
    const data = await updateUserDeclaration(payload);
    if (userDeclarationAccepted) {
      console.log(data);
      console.log("✅ Moving to INTRODUCTION step");
      setUserData({ userDeclaration: userDeclarationAccepted });
      console.log(userData);
      setStep(STEPS.INTRODUCTION);
    } else {
      console.log("⚠️ User declaration not accepted yet");
      setUserData({ userDeclaration: userDeclarationAccepted });
      setStep(STEPS.USER_DECLARATION);
    }
  };

  // Handle introduction continue
  const handleIntroductionContinue = () => {
    setStep(STEPS.COMPLETE_PROFILE);
  };

  const handleIntroductionKnownClientContinue = async () => {
    setIsLoading(true);
    setError("");
    try {
      console.log("✅ Known client continue: skipping topic selection");
      setSelectedMainTopic(null);
      setSelectedSubTopic(null);
      setStep(STEPS.READY);
      const userId = useChatStore.getState().userData.userId;
      onComplete?.({ userId, exists: true });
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
        email: data.user.email || undefined,
        fullName: data.user.fullName || "",
        nickname: data.user.nickname || "",
        gender: data.user.gender || "",
        birthYear: data.user.birthYear || "",
        language: preferredLanguage,
        languages: data.user.languages?.length
          ? data.user.languages
          : [preferredLanguage],
        organizationId:
          data.user.organizationId || userData.organizationId || null,
        organization: data.user.organization || userData.organization || null,
      });

      if (data.nextStep === "topic" || data.profileComplete === true) {
        // If profile is complete, check if they have a topic selected
        const hasSelectedTopic =
          data.user.selectedTopic ||
          data.user.selectedMainTopic ||
          data.user.selectedSubTopic ||
          userData.selectedTopic ||
          userData.selectedMainTopic ||
          userData.selectedSubTopic;

        // If user already has a topic selected, go to ready
        if (hasSelectedTopic) {
          console.log("✅ User with topic selected, going to READY");
          setStep(STEPS.READY);
          onComplete?.({ userId: data.user.id, exists: true });
          return;
        }

        // Otherwise, show introduction to known client
        console.log("🔵 Existing user via UUID entry, showing introduction...");
        try {
          // Check if user has organizationId to fetch chatBotInitialize data
          const organizationId =
            data.user.organizationId || userData.organizationId;

          if (organizationId) {
            console.log(
              "🔵 Fetching chatBotInitialize for organization:",
              organizationId,
            );
            const initDataResponse =
              await getChatBotInitializeByOrganization(organizationId);

            if (
              initDataResponse?.success &&
              initDataResponse?.data &&
              initDataResponse.data.length > 0
            ) {
              const initData = initDataResponse.data[0];
              console.log("✅ ChatBot Initialize data loaded:", initData);
              console.log("🔵 isKnownClient field:", initData.isKnownClient);
              console.log("🔵 Full initData keys:", Object.keys(initData));
              setChatBotInitialize(initData);
            } else {
              console.log(
                "⚠️ No ChatBot Initialize data found for organization",
              );
              console.log("   Response:", initDataResponse);
            }
          } else {
            console.log("⚠️ No organizationId found for user");
          }

          // Set step to show introduction to known client
          // Topics will be fetched when user clicks continue
          setStep(STEPS.INTRODUCTION_KNOWN_CLIENT);
        } catch (initError) {
          console.error("❌ Error fetching chatBotInitialize:", initError);
          // Still show the introduction step even if fetch fails
          setStep(STEPS.INTRODUCTION_KNOWN_CLIENT);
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
      const u = (
        useChatStore.getState().userData.uuid || getLocalUUID()
      ).trim();
      if (!u) throw new Error("missing uuid");

      const data = await sendUUIDByEmail({ email, uuid: u });
      if (!data?.success) {
        setError(data?.message || "שליחת המייל נכשלה");
        setIsLoading(false);
        return;
      }

      setUserData({ email });
      await Swal.fire({
        icon: "success",
        title: "נשלח!",
        text: "שלחנו לך את קוד ה-UUID למייל.",
      });

      // After sending email, fetch organizations and go to organization selection
      console.log("🔵 Fetching organizations after email sent...");
      try {
        const orgsData = await getOrganizations();
        console.log(
          "🔵 Full organizations response:",
          JSON.stringify(orgsData, null, 2),
        );
        console.log("🔵 Response type:", typeof orgsData);
        console.log(
          "🔵 Response keys:",
          orgsData ? Object.keys(orgsData) : "null/undefined",
        );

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
          console.log(
            "⚠️ No organizations found or invalid response structure",
          );
          console.log("   orgsList:", orgsList);
          console.log("   orgsList type:", typeof orgsList);
          // If no organizations, skip to profile completion
          setStep(STEPS.COMPLETE_PROFILE);
        }
      } catch (orgError) {
        console.error("❌ Error fetching organizations:", orgError);
        console.error(
          "   Error details:",
          orgError.response?.data || orgError.message,
        );
        console.error("   Error stack:", orgError.stack);
        setError(
          "שגיאה בטעינת רשימת הארגונים: " +
            (orgError.message || "שגיאה לא ידועה"),
        );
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
      title: "הקוד שלך",
      html: `
        <div style="direction:ltr; font-size:22px; font-weight:bold; padding:10px; background:#f5f5f5; border-radius:8px;">
          ${u}
        </div>
        <div style="margin-top:10px; font-size:13px; color:#666;">
          שמר/י אותו כדי להתחבר שוב בעתיד.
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
      console.log(
        "🔵 Full organizations response:",
        JSON.stringify(data, null, 2),
      );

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
        setStep(STEPS.USER_DECLARATION);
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
        organizationId: state.organizationId || undefined,
      };

      console.log(
        "🔵 Saving profile with organizationId:",
        payload.organizationId,
      );
      const data = await completeProfile(payload);
      console.log(
        "✅ Profile saved, user organizationId:",
        data.user?.organizationId,
      );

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
        languages: data.user.languages?.length
          ? data.user.languages
          : [preferredLanguage],
        organizationId:
          data.user.organizationId || state.organizationId || null,
        organization: state.organization || null, // Keep the organization object if we have it
        userDeclaration: data.user.userDeclaration,
      });

      // Send profile completed event via WebSocket
      if (wsConnected) {
        sendOnboardingEvent("profile_completed", {
          userId,
          nickname,
          gender,
          birthYear,
        });
      }

      // Send profile completed event via WebSocket
      if (wsConnected) {
        sendOnboardingEvent("profile_completed", {
          userId,
          nickname,
          gender,
          birthYear,
        });
      }

      // After profile completion, go to known-client intro
      console.log("✅ Profile complete, going to INTRODUCTION_KNOWN_CLIENT");
      setStep(STEPS.INTRODUCTION_KNOWN_CLIENT);
    } catch (e) {
      console.error(e);
      setError("שגיאה בשמירת פרופיל");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === STEPS.LOADING)
    return <div style={{ direction: "rtl" }}>טוען…</div>;

  // Debug: Log current step
  console.log(
    "🔵 Current step:",
    step,
    "organizations:",
    organizations.length,
    "chatBotInitialize:",
    !!chatBotInitialize,
  );

  return (
    <div
      style={{
        direction: "rtl",
        width: "100%",
        maxWidth: step === STEPS.READY ? "100%" : 550,
        margin: "0 auto",
        padding: step === STEPS.READY ? 0 : "clamp(1rem, 4vw, 2rem)",
        paddingBottom: step === STEPS.READY ? 0 : "clamp(3rem, 8vw, 5rem)",
        minHeight: "100vh",
        maxHeight: "100vh",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        color: "#333333",
        fontSize: "clamp(16px, 0.6vw + 14px, 19px)",
        justifyContent: step === STEPS.READY ? "stretch" : "flex-start",
        alignItems: step === STEPS.READY ? "stretch" : "center",
        position: "relative",
      }}
    >
      {showHeader && (
        <>
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 100,
              background: "#ffffff",
              boxShadow: "0 1px 6px rgba(0, 0, 0, 0.08)",
              borderBottom: "3px solid transparent",
              borderImage:
                "linear-gradient(135deg, rgb(189, 198, 241) 0%, rgb(213, 188, 241) 100%) 1",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 550,
                margin: "0 auto",
                padding: "0.5rem 0.75rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                minHeight: 56,
              }}
            >
              <div
                style={{
                  minWidth: 80,
                  display: "flex",
                  justifyContent: "flex-start",
                }}
              >
                {canGoBack && (
                  <button
                    onClick={handleGoBack}
                    disabled={isLoading}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#333",
                      cursor: "pointer",
                      color: "hsl(288, 67.90%, 78.00%)",
                      fontSize: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                    aria-label="Back"
                  >
                    ◀
                  </button>
                )}
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {logo && (
                  <img
                    src={logo}
                    alt="logo"
                    width={100}
                    style={{ maxWidth: "100px", height: "auto" }}
                  />
                )}
              </div>
              <div
                style={{
                  minWidth: 80,
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                {showEditProfile && (userData.uuid || getLocalUUID()) && (
                  <button
                    onClick={openEditProfilePopup}
                    disabled={isLoading}
                    style={{ padding: "6px 10px", marginRight: 6 }}
                  >
                    <img style={{ width: 40, height: 40 }} src={editProfile} alt="edit-profile" />
                   
                  </button>
                )}
              </div>
            </div>
          </div>
          <div style={{ height: headerHeight }} />
        </>
      )}

      {error && (
        <div
          style={{
            background: "#ffecec",
            border: "1px solid #ffb3b3",
            padding: 10,
            borderRadius: 8,
          }}
        >
          {error}
        </div>
      )}

      {/* WebSocket Connection Status (optional, for debugging) */}
      {process.env.NODE_ENV === "development" && (
        <div
          style={{
            position: "fixed",
            bottom: 50,
            left: 10,
            padding: "4px 8px",
            background: wsConnected
              ? "#4CAF50"
              : wsConnecting
                ? "#FF9800"
                : "#F44336",
            color: "white",
            borderRadius: 4,
            fontSize: 14,
            zIndex: 1000,
          }}
        >
          WS:{" "}
          {wsConnected
            ? "Connected"
            : wsConnecting
              ? "Connecting..."
              : "Disconnected"}
        </div>
      )}

      {/* Real-time Guidance from WebSocket */}
      {/* {guidance && (
        <div style={{ 
          background: "#e3f2fd", 
          border: "1px solid #2196F3", 
          padding: 12, 
          borderRadius: 8,
          marginBottom: 16
        }}>
          <div style={{ fontWeight: "bold", marginBottom: 4 }}>💡 Guidance:</div>
          <div>{guidance.message || guidance.text}</div>
          <button 
            onClick={clearGuidance}
            style={{ marginTop: 8, padding: "4px 8px", fontSize: 12 }}
          >
            Dismiss
          </button>
        </div>
      )} */}

      {step === STEPS.SELECT_LANGUAGE && (
        <>
          {logo && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <img
                src={logo}
                alt="logo"
                width={260}
                style={{
                  maxWidth: "260px",
                  height: "auto",
                  paddingTop: "80px",
                }}
              />
            </div>
          )}
          <h2 style={{ textAlign: "center" }}>ברוכים הבאים ל‑Mentalica</h2>
          <p style={{ textAlign: "center", color: "#444", maxWidth: 420 }}>
            Mentalica מעניקה תמיכה מנטלית מקצועית ונגישה בכל זמן, עם ליווי מותאם
            אישית ותקשורת בטוחה ודיסקרטית.
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <label style={{ fontWeight: 600 }}>
              בחירת שפה <span style={{ fontSize: 24 }}>🌐</span> Select language
            </label>
            <div style={{ position: "relative", width: "100%", maxWidth: 320 }}>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setLanguageDropdownOpen((v) => !v)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  textAlign: "right",
                  borderRadius: 8,
                  border: "1px solid #ccc",
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                {userData.language != "he" ? userData.language : "בחר/י שפה"}
              </button>
              {languageDropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    marginBottom: 6,
                    background: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: 8,
                    boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    zIndex: 5,
                    maxHeight: 200,
                    overflowY: "auto",
                  }}
                >
                  {languages.map((l) => (
                    <button
                      key={l.nameHeb}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setLanguageDropdownOpen(false);
                        selectLanguage(l.nameHeb);
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        textAlign: "right",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      {l.nameHeb} / {l.nameEng}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {step === STEPS.NEW_OR_EXISTING && (
        <>
          <h2 style={{ paddingTop: "60px", textAlign: "center" }}>
            האם זו השיחה הראשונה שלך עם מנטליקה?
          </h2>
          <div style={{ display: "grid", gap: 10 }}>
            <button onClick={chooseNew} disabled={isLoading}>
              {isLoading ? "יוצר קוד…" : "אני משתמש/ת חדש/ה"}
            </button>
            <button onClick={chooseExisting} disabled={isLoading}>
              כבר דיברתי איתכם בעבר
            </button>
          </div>
        </>
      )}

      {step === STEPS.ENTER_UUID && (
        <EnterUuid isLoading={isLoading} onSubmit={handleLoginWithUUID} />
      )}

      {step === STEPS.UUID_DELIVERY && (
        <UuidDelivery
          isLoading={isLoading}
          uuid={userData.uuid || getLocalUUID()}
          onSendEmail={handleSendUuidEmail}
          onShowOnScreen={handleShowUuidOnScreen}
        />
      )}

      {/* {step === STEPS.SELECT_ORGANIZATION && (
        <SelectOrganization
          isLoading={isLoading}
          organizations={organizations}
          onSelect={handleOrganizationSelect}
        />
      )} */}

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
      {step === STEPS.INTRODUCTION_KNOWN_CLIENT && (
        <>
          <IntroKnownClient
            isLoading={isLoading}
            introKnownClient={chatBotInitialize?.isKnownClient || ""}
            onContinue={handleIntroductionKnownClientContinue}
            userName={userData.nickname || ""}
          />
        </>
      )}

      {step === STEPS.COMPLETE_PROFILE && (
        <ProfileForm
          isLoading={isLoading}
          genders={genders}
          initial={{
            nickname: userData.nickname || "",
            gender: userData.gender || "",
            birthYear: userData.birthYear || "",
          }}
          languageLabel={
            languages.find((x) => x.nameHeb === userData.language)?.nameHeb ||
            userData.language ||
            ""
          }
          anonymousExplanation={chatBotInitialize?.anonymousExplanation}
          birthExplanation={chatBotInitialize?.birthExplanation}
          genderExplanation={chatBotInitialize?.genderExplanation}
          onSubmit={handleCompleteProfile}
        />
      )}

      {/* {step === STEPS.SELECT_TOPICS && (
        <SelectTopics
          gender={userData.gender}
          isLoading={isLoading}
          topics={topics}
          selectedMainTopic={selectedMainTopic}
          selectedSubTopic={selectedSubTopic}
          onSelectMainTopic={setSelectedMainTopic}
          onSelectSubTopic={setSelectedSubTopic}
          onBack={() => {
            setSelectedMainTopic(null);
            setSelectedSubTopic(null);
          }}
          onContinue={() => {
            console.log("🔵 Topic selection complete, mainTopic:", selectedMainTopic, "subTopic:", selectedSubTopic);
            // Save both main topic and subtopic (if selected)
            const topicData = {
              selectedMainTopic,
              selectedSubTopic: selectedSubTopic || null,
              selectedTopic: selectedSubTopic || selectedMainTopic // Keep for backward compatibility
            };
            setUserData(topicData);
            
            // Send topic selected event via WebSocket
            if (wsConnected) {
              sendOnboardingEvent('topic_selected', {
                userId: useChatStore.getState().userData.userId,
                mainTopic: selectedMainTopic,
                subTopic: selectedSubTopic,
              });
            }
            
            setStep(STEPS.READY);
            const userId = useChatStore.getState().userData.userId;
            onComplete?.({ userId, exists: true });
          }}
        />
      )} */}

      {step === STEPS.READY && (
        <div
          style={{
            width: "100%",
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        >
          <FlowChatPage
            userId={userData.userId}
            // topic={selectedMainTopic}
            gender={userData.gender}
            birthYear={userData.birthYear}
            clickProfile={openEditProfilePopup}
          />
        </div>
      )}
    </div>
  );
}
