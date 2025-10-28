import React from "react";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Profile() {
  const { t } = useTranslation("profile");

  return (
    <section id="profile">
      <div className="profile-row">
        <div className="profile-box visible-border">
          <div className="profile-text">
            <h1 className="profile-title">{t("title")}</h1>
            <h2>{t("subtitle")}</h2>
            <p>{t("p1")}</p>
            <ul>
              <li>{t("li1")}</li>
              <li>{t("li2")}</li>
              <li>{t("li3")}</li>
              <li>{t("li4")}</li>
            </ul>
            <p className="p2">{t("p2")}</p>
            <p className="p2">
              <span className="profile-framed">{t("p3")}</span>
            </p>
          </div>
        </div>
        <div className="profile-box invisible-border">
          <img
            src="/assets/profilepicNew.jpg"
            alt="Profile"
            className="profile-img"
          />
        </div>
      </div>
    </section>
  );
}

export default Profile;