import React from 'react';
import Navbar from '../common/Navbar';

const Layout = ({ children }) => {
  return (
    <div className="app-layout">
      <header className="app-header">
        <Navbar />
      </header>
      
      <main className="main-content">
        <div className="content-container">
          {children}
        </div>
      </main>
      
      <footer className="app-footer">
        <div className="footer-container">
          <div className="footer-info">
            <p>&copy; 2025 Mentalica Admin Panel</p>
            <p>מערכת ניהול מטפלים וארגונים בתחום הבריאות הנפשית</p>
          </div>
          <div className="footer-links">
            <span>גרסה 1.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;