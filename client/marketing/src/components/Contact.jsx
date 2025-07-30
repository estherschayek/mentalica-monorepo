import React from "react";
import { useTranslation } from "react-i18next";
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Contact() {
  const { t } = useTranslation("contact");

  return (
    <section id="contact">
      <h1 className="contact-title">{t("title")}</h1>
      <div className="contact-form-wrapper">
        <form className="contact-form" action="/submit-contact" method="POST">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="first-name">{t("firstName")}</label>
              <input type="text" id="first-name" name="first-name" required />
            </div>
            <div className="form-group">
              <label htmlFor="last-name">{t("lastName")}</label>
              <input type="text" id="last-name" name="last-name" required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">{t("email")}</label>
            <input type="email" id="email" name="email" required />
          </div>

          <div className="form-group">
            <label htmlFor="phone">{t("phone")}</label>
            <input type="tel" id="phone" name="phone" />
          </div>

          <div className="form-group">
            <label htmlFor="message">{t("message")}</label>
            <textarea id="message" name="message" rows="5" required></textarea>
          </div>

          <button type="submit" className="primary-btn">{t("submit")}</button>
        </form>
      </div>
    </section>
  );
}

export default Contact;
