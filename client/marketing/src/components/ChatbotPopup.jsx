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
  const [currentStep, setCurrentStep] = useState('welcome'); // welcome, email, code, userInfo, topic, chat
  const [userData, setUserData] = useState({
    email: '',
    code: '',
    fullName: '',
    gender: '',
    birthYear: '',
  });
  const [selectedTopic, setSelectedTopic] = useState('');
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [requiresAdditionalInfo, setRequiresAdditionalInfo] = useState(false);
  const [topics, setTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(false);

  // Show popup after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if user already dismissed today
      const dismissed = localStorage.getItem('chatbotDismissed');
      const today = new Date().toDateString();
      
      if (dismissed !== today) {
        setIsVisible(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!userData.email) {
      setError('אנא הזן/י כתובת אימייל');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3004/api/chat/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setCurrentStep('code');
      } else {
        setError(data.message || 'שגיאה בשליחת קוד אימות');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      setError('שגיאת תקשורת עם השרת');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP code
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!userData.code) {
      setError('אנא הזן/י את קוד האימות');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3004/api/chat/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          code: userData.code,
          // If we already have user info, send it
          ...(userData.fullName && {
            fullName: userData.fullName,
            gender: userData.gender,
            birthYear: userData.birthYear,
          }),
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setUserId(data.user.id);
        
        if (data.isReturning) {
          // Returning user - go directly to topic selection
          setCurrentStep('topic');
        } else {
          // New user - proceed to topic selection
          setCurrentStep('topic');
        }
      } else if (data.requiresAdditionalInfo) {
        // New user needs to provide additional info
        setRequiresAdditionalInfo(true);
        setCurrentStep('userInfo');
      } else {
        setError(data.message || 'קוד אימות שגוי');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setError('שגיאת תקשורת עם השרת');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Submit additional user info (for new users)
  const handleSubmitUserInfo = async (e) => {
    e.preventDefault();
    
    if (!userData.fullName) {
      setError('אנא הזן/י שם מלא');
      return;
    }

    // Try to verify OTP again with additional info
    await handleVerifyOTP(e);
  };

  // Fetch topics from API
  const fetchTopics = async () => {
    setLoadingTopics(true);
    try {
      const response = await fetch('http://localhost:3004/api/chat/topics');
      const data = await response.json();
      
      if (data.success && data.topics) {
        setTopics(data.topics);
      } else {
        console.error('Failed to fetch topics:', data.message);
        // Fallback to empty array
        setTopics([]);
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
      // Fallback to empty array
      setTopics([]);
    } finally {
      setLoadingTopics(false);
    }
  };

  // Fetch topics when reaching topic selection step
  useEffect(() => {
    if (currentStep === 'topic' && topics.length === 0) {
      fetchTopics();
    }
  }, [currentStep]);

  // Handle topic selection and open chatbot
  const handleTopicSelect = async (topic) => {
    setSelectedTopic(topic.label);
    
    try {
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
                onClick={() => setCurrentStep('email')}
                className="btn-primary"
              >
                בואו נתחיל
              </button>
            </div>
          )}

          {currentStep === 'email' && (
            <div className="chatbot-identify">
              <h4>הזנת אימייל</h4>
              <p className="subtitle">נשלח לך קוד אימות למייל</p>
              <form onSubmit={handleSendOTP}>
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
                    disabled={isLoading}
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'שולח...' : 'שלח קוד אימות'}
                </button>
              </form>
            </div>
          )}

          {currentStep === 'code' && (
            <div className="chatbot-identify">
              <h4>אימות קוד</h4>
              <p className="subtitle">הזן/י את הקוד שנשלח ל-{userData.email}</p>
              <form onSubmit={handleVerifyOTP}>
                <div className="form-group">
                  <label htmlFor="code">קוד אימות (6 ספרות) *</label>
                  <input
                    type="text"
                    id="code"
                    name="code"
                    value={userData.code}
                    onChange={handleInputChange}
                    required
                    placeholder="123456"
                    maxLength="6"
                    pattern="[0-9]{6}"
                    disabled={isLoading}
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'מאמת...' : 'אמת קוד'}
                </button>
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={() => setCurrentStep('email')}
                  disabled={isLoading}
                >
                  חזור לשינוי אימייל
                </button>
              </form>
            </div>
          )}

          {currentStep === 'userInfo' && (
            <div className="chatbot-identify">
              <h4>פרטים נוספים</h4>
              <p className="subtitle">בואו נכיר - ספר/י לנו עוד קצת</p>
              <form onSubmit={handleSubmitUserInfo}>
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
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="gender">מגדר</label>
                  <select
                    id="gender"
                    name="gender"
                    value={userData.gender}
                    onChange={handleInputChange}
                    disabled={isLoading}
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
                    disabled={isLoading}
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'שומר...' : 'המשך'}
                </button>
              </form>
            </div>
          )}

          {currentStep === 'topic' && (
            <div className="chatbot-topic-selection">
              <h4>מה סוג המצוקה שלך?</h4>
              <p className="topic-subtitle">בחר/י את הנושא שהכי מדבר אלייך</p>
              
              {loadingTopics ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>טוען נושאים...</p>
                </div>
              ) : topics.length === 0 ? (
                <div className="error-message">
                  לא ניתן לטעון נושאים כרגע. אנא נסה שוב מאוחר יותר.
                </div>
              ) : (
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
              )}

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
