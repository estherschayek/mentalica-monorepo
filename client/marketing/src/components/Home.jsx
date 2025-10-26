import React from 'react';
import Profile from './Profile';
import Mission from './Mission';
import Quiz from './Quiz';
import Contact from './Contact';
import ChatbotPopup from './ChatbotPopup';
import '../styles/styles.css';
import '../styles/mediaqueries.css';
/* import Testimonies from './Testimonies'; */

function Home() {
  return (
    <>
      <div className="scroll-wrapper">
        <section id="profile" className="scroll-section"><Profile /></section>
        <section id="mission" className="scroll-section"><Mission /></section>
        <section id="quiz" className="scroll-section"><Quiz /></section>
        {/* <section id="testimonies" className="scroll-section"><Testimonies /></section> */}
        <section id="contact" className="scroll-section"><Contact /></section>
      </div>
      <ChatbotPopup />
    </>
  );
}

export default Home;
