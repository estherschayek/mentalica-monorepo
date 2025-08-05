import React from "react";
import { HashLink as Link } from 'react-router-hash-link';
import { useTranslation } from "react-i18next";
import AccountHeader from "./AccountHeader";
import Footer from "./Footer";
import "../styles/my-account.css";
import "../styles/mediaqueries.css";

function MyAccount() {
  const { t } = useTranslation("myaccount");

  return (
    <>
      <AccountHeader />
      <div className="account-container">
        <aside className="account-sidebar">
          <h2>{t("welcome")}</h2>
          <h3>{t("title")}</h3>
          <ul className="account-menu">
            <li><Link to="#">{t("personal")}</Link></li>
            <li><Link to="#">{t("therapist")}</Link></li>
            <li><Link to="#">{t("history")}</Link></li>
            <li><Link to="#">{t("notes")}</Link></li>
            <li><Link to="#">{t("preferences")}</Link></li>
            <li><Link to="/">{t("logout")}</Link></li>
          </ul>
        </aside>

        <section className="account-content">
          <h2>{t("personal")}</h2>
          <p>{t("infoMessage")}</p>
        </section>
      </div>
      <Footer />
    </>
  );
}

export default MyAccount;
