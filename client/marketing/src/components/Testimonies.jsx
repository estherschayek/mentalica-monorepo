import React from "react";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Testimonies() {
  const { t } = useTranslation("testimonies");

  return (
    <section id="testimonies">
      <h1 className="testimonies-title">{t("title")}</h1>
    </section>
  );
}

export default Testimonies;
