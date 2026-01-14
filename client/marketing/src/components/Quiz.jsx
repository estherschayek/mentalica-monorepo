import React from "react";
import { useTranslation } from "react-i18next";
import useQuizAnimation from "../hooks/UseQuizAnimation.js";
import { Link } from 'react-router-dom';
import "../styles/styles.css";
import "../styles/mediaqueries.css";
import logo from '@commonClient/assets/logo.svg'

function Quiz() {
  const { t } = useTranslation("quiz");
  useQuizAnimation();

  return (
    <section id="quiz">
      <div className="quiz-content-wrapper">
        <div className="quiz-text">
          <h1 className="quiz-title">{t("title")}</h1>
          <h2>{t("subtitle")}</h2>
          <ol>
            <li>{t("step1")}</li>
            <li>{t("step2")}</li>
            <li>{t("step3")}</li>
          </ol>
          <p>{t("closing")}</p>
            <button className="start-here"><a href={`${window.location.origin}/chatbot/`}>{t("startButton")}</a></button>
        </div>
        <div className="iphone">
          <div className="top-bar">
            <div className="camera"></div>
            <div className="speaker"></div>
          </div>
          <div className="screen">
            <div className="chat-header">${logo}</div>
            <div className="chat-content">
              <div className="chat-bubble left" id="bubble1">{t("chat1")}</div>
              <div className="chat-bubble right" id="bubble2">{t("chat2")}</div>
              <div className="chat-bubble left" id="bubble3">{t("chat3")}</div>
            </div>
            <div className="response-picker">
              <p>{t("pickerLabel")}</p>
              <div className="options">
                <button>{t("option1")}</button>
                <button>{t("option2")}</button>
                <button>{t("option3")}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Quiz;
