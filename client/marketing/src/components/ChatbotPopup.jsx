import React, { useState, useEffect } from 'react';
import './ChatbotPopup.css';

/**
 * ChatbotPopup Component
 * Displays a chatbot popup on the homepage after a 2-second delay
 * Handles user identification and conversation initiation
 */
const ChatbotPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentStep, setCurrentStep] = useState('welcome'); // welcome, identify, chat
  const [userData, setUserData] = useState({
    email: '',
    fullName: '',
    gender: '',
    birthYear: '',
  });
  const [selectedTopic, setSelectedTopic] = useState('');
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState('');

  // Available distress topics (in Hebrew)
  const topics = [
    { id: 'anxiety', label: 'חרדה' },
    { id: 'depression', label: 'דכדוך' },
    { id: 'loneliness', label: 'בדידות' },
    { id: 'insecurity', label: 'חוסר ביטחון' },
    { id: 'anger', label: 'כעס' },
    { id: 'stress', label: 'לחץ' },
    { id: 'grief', label: 'אבל' },
    { id: 'other', label: 'אחר' },
  ];

  // Show popup after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if user already dismissed today
      const dismissed = localStorage.getItem('chatbotDismissed');
      const today = new Date().toDateString();
      
      if (dismissed !== today) {
        setIsVisible(true);
        checkReturningUser();
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Check if user is returning based on IP
  const checkReturningUser = async () => {
    try {
      // Get user's IP (simplified - in production use a proper IP detection service)
      const ipAddress = await getUserIP();
      
      const response = await fetch('http://localhost:3004/api/chat/identify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ipAddress }),
      });

      const data = await response.json();
      
      if (data.success && data.isReturning) {
        // Returning user
        setUserId(data.user.id);
        setCurrentStep('chat');
      }
    } catch (error) {
      console.error('Error checking returning user:', error);
    }
  };

  // Get user IP (simplified version)
  const getUserIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('Error getting IP:', error);
      return null;
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  // Handle new user registration
  const handleSubmitUserData = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!userData.email || !userData.fullName) {
      setError('אנא מלא/י את כל השדות הנדרשים');
      return;
    }

    try {
      const ipAddress = await getUserIP();
      
      const response = await fetch('http://localhost:3004/api/chat/identify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...userData,
          ipAddress,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setUserId(data.user.id);
        setCurrentStep('topic');
      } else {
        setError(data.message || 'שגיאה ביצירת משתמש');
      }
    } catch (error) {
      console.error('Error submitting user data:', error);
      setError('שגיאת תקשורת עם השרת');
    }
  };

  // Handle topic selection and open chatbot
  const handleTopicSelect = async (topic) => {
    setSelectedTopic(topic.label);
    
    try {
      const ipAddress = await getUserIP();
      
      const response = await fetch('http://localhost:3004/api/chat/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          topic: topic.label,
          ipAddress,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Redirect to chatbot with chat ID
        const chatbotUrl = `${window.location.origin}/chatbot?chatId=${data.chat.id}`;
        window.open(chatbotUrl, '_blank');
        
        // Close popup after opening chatbot
        handleClose();
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      setError('שגיאה בפתיחת השיחה');
    }
  };

  // Close and dismiss popup
  const handleClose = () => {
    setIsVisible(false);
    // Store dismissal for today
    localStorage.setItem('chatbotDismissed', new Date().toDateString());
  };

  // Toggle minimize
  const handleToggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  if (!isVisible) return null;

  return (
    <div className={`chatbot-popup ${isMinimized ? 'minimized' : ''}`}>
      <div className="chatbot-header">
        <div className="chatbot-avatar">🤖</div>
        <div className="chatbot-title">
          <h3>טלי - העוזרת הדיגיטלית שלך</h3>
          <p>שיחות אישיות נתמכות AI</p>
        </div>
        <div className="chatbot-controls">
          <button 
            onClick={handleToggleMinimize}
            className="btn-minimize"
            aria-label={isMinimized ? 'הרחב' : 'מזער'}
          >
            {isMinimized ? '□' : '_'}
          </button>
          <button 
            onClick={handleClose}
            className="btn-close"
            aria-label="סגור"
          >
            ×
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="chatbot-content">
          {currentStep === 'welcome' && (
            <div className="chatbot-welcome">
              <p className="welcome-message">
                שלום! 👋 אני כאן כדי לעזור לך. בואי נתחיל בהכרות קצרה.
              </p>
              <button 
                onClick={() => setCurrentStep('identify')}
                className="btn-primary"
              >
                בואו נתחיל
              </button>
            </div>
          )}

          {currentStep === 'identify' && (
            <div className="chatbot-identify">
              <h4>בואי נכיר</h4>
              <form onSubmit={handleSubmitUserData}>
                <div className="form-group">
                  <label htmlFor="email">אימייל *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={userData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="your@email.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fullName">שם מלא או כינוי *</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={userData.fullName}
                    onChange={handleInputChange}
                    required
                    placeholder="איך לקרוא לך?"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="gender">מגדר</label>
                  <select
                    id="gender"
                    name="gender"
                    value={userData.gender}
                    onChange={handleInputChange}
                  >
                    <option value="">בחר/י</option>
                    <option value="זכר">זכר</option>
                    <option value="נקבה">נקבה</option>
                    <option value="אחר">אחר</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="birthYear">שנת לידה</label>
                  <input
                    type="number"
                    id="birthYear"
                    name="birthYear"
                    value={userData.birthYear}
                    onChange={handleInputChange}
                    min="1920"
                    max={new Date().getFullYear()}
                    placeholder="1990"
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn-primary">
                  המשך
                </button>
              </form>
            </div>
          )}

          {currentStep === 'topic' && (
            <div className="chatbot-topic-selection">
              <h4>מה סוג המצוקה שלך?</h4>
              <p className="topic-subtitle">בחר/י את הנושא שהכי מדבר אלייך</p>
              
              <div className="topic-grid">
                {topics.map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => handleTopicSelect(topic)}
                    className="topic-button"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>
          )}

          {currentStep === 'chat' && (
            <div className="chatbot-redirect">
              <p>פותח את ממשק השיחה...</p>
              <div className="loading-spinner"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatbotPopup;
