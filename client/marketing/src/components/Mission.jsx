import React from "react";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Mission() {
  const { t } = useTranslation("mission");

  return (
    <section id="mission">
      <h1 className="mission-title">{t("title")}</h1>
      <h2>{t("subtitle")}</h2>
      <p>{t("p1")}</p>
      <p>{t("p2")}</p>
      <p>{t("p3")}</p>
      <ul>
        <li>{t("li1")}</li>
        <li>{t("li2")}</li>
        <li>{t("li3")}</li>
        <li>{t("li4")}</li>
      </ul>
    </section>
  );
}

export default Mission;
