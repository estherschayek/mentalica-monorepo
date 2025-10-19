import { useEffect } from "react";

const GoogleTranslate = () => {
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "he",
          includedLanguages: "he,en",
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        "google_translate_element"
      );
    };

    const script = document.createElement("script");
    script.src =
      "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);

    const style = document.createElement("style");
    style.innerHTML = `
      /* תמיכה בבאנר תרגום */
      body.translated-ltr,
      body.translated-rtl {
        top: 40px !important;
        padding-top: 40px !important;
      }
      
      /* הסתרת טקסט מיותר */
      .goog-te-gadget {
        font-family: inherit !important;
        font-size: 0 !important;
      }
      
      .goog-te-gadget > span {
        display: none !important;
      }
      
      .goog-te-gadget > div {
        display: inline-block !important;
      }
      
      /* עיצוב הדרופדאון */
      .goog-te-combo {
        padding: 8px 12px !important;
        border: none !important;
        border-radius: 12px !important;
        font-size: 14px !important;
        font-family: inherit !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        background-color: transparent !important;
        color: #333 !important;
        outline: none !important;
      }
      
      .goog-te-combo:hover {
        background-color: rgba(0, 0, 0, 0.05) !important;
      }
      
      /* הסתרת לוגו */
      .goog-logo-link,
      .goog-te-gadget img {
        display: none !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: "60px",
        right: "16px",
        zIndex: 999997,
        backgroundColor: "white",
        borderRadius: "20px",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.15)",
        padding: "6px 14px",
        fontSize: "14px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        transition: "all 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.2)";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 2px 10px rgba(0, 0, 0, 0.15)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <span style={{ fontSize: "18px" }}>🌐</span>
      <div id="google_translate_element"></div>
    </div>
  );
};

export default GoogleTranslate;