import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import MyAccount from './components/MyAccount';
import Faq from './components/Faq';
import Therapists from './components/Therapists';
import TermsOfUse from './components/TermsOfUse';
import './i18n';
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
//import GoogleTranslate from "./components/GoogleTranslate";
import 'primereact/resources/themes/lara-light-indigo/theme.css';

import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'he' ? 'rtl' : 'ltr';
  }, [i18n.language]);

  return (
    <Router>
      {/* <GoogleTranslate /> */}
      <Routes>
        <Route path="/" element={<><Header /><Home /><Footer /></>} />
        <Route path="/login" element={<><Header /><Login /><Footer /></>} />
        <Route path="/register" element={<><Header /><Register /><Footer /></>} />
        <Route path="/my-account" element={<MyAccount />} /> 
        <Route path="/faq" element={<><Header /><Faq /><Footer /></>} /> 
        <Route path="/therapists" element={<><Header /><Therapists /><Footer /></>} /> 
        <Route path="/terms" element={<><Header /><TermsOfUse /><Footer /></>} />
      </Routes>
    </Router>
  );
}
export default App;
