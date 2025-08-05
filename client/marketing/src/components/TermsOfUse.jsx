import React from "react";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function TermsOfUse() {
    const { t } = useTranslation("terms");
  
    return (
      <div className="terms-page">
        <div className="page-container">
          <h1 className="terms-title">{t("title")}</h1>
  
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const sectionTitle = t(`section${n}_title`);
            const sectionBody = t(`section${n}_body`, { returnObjects: true });
  
            return (
              <div key={n} className="terms-section">
                <h2 className="terms-subtitle">{sectionTitle}</h2>
                {sectionBody.map((line, i) => {
                  if (line.trim().startsWith("-")) {
                    // it's a bullet point, strip the dash and make a list
                    return (
                      <ul key={`ul-${i}`} className="terms-list">
                        <li>{line.replace(/^- /, "")}</li>
                      </ul>
                    );
                  } else {
                    return <p key={i}>{line}</p>;
                  }
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

export default TermsOfUse;