import React, { useState, useEffect } from 'react';

/**
 * ChatbotInitial Component
 * Handles user identification via OTP and topic selection
 * Full-page component (not a popup)
 * Styles are imported in App.jsx (chatbot.css)
 */
const ChatbotInitial = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState('welcome'); // welcome, email, code, userInfo, topic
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

  // Fetch topics when reaching topic selection step
  useEffect(() => {
    if (currentStep === 'topic') {
      fetchTopics();
    }
  }, [currentStep]);

  const fetchTopics = async () => {
    setLoadingTopics(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/topics`);
      const data = await response.json();
      if (data.success) {
        setTopics(data.topics);
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
      setError('לא ניתן לטעון נושאים כרגע');
    } finally {
      setLoadingTopics(false);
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
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/send-otp`, {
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
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          code: userData.code,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // User verified - check if returning or new
        setUserId(data.user.id);
        
        if (data.isReturning) {
          // Returning user - go directly to topic selection
          setCurrentStep('topic');
        } else {
          // New user - need additional info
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
    
    if (!userData.fullName || !userData.gender || !userData.birthYear) {
      setError('אנא מלא/י את כל השדות');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          code: userData.code,
          fullName: userData.fullName,
          gender: userData.gender,
          birthYear: parseInt(userData.birthYear),
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setUserId(data.user.id);
        setCurrentStep('topic');
      } else {
        setError(data.message || 'שגיאה בשמירת הנתונים');
      }
    } catch (error) {
      console.error('Error submitting user info:', error);
      setError('שגיאת תקשורת עם השרת');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 4: Start conversation with selected topic
  const handleTopicSelection = async (topic) => {
    setSelectedTopic(topic);
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          topic,
        }),
      });

      const data = await response.json();
      
      if (data.success && onComplete) {
        // Call onComplete with userId and chatId
        onComplete(userId, data.chat.id);
      } else {
        setError(data.message || 'שגיאה בהתחלת השיחה');
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      setError('שגיאת תקשורת עם השרת');
    } finally {
      setIsLoading(false);
    }
  };

  // Render based on current step
  return (
    <div className="chatbot-initial-container">
      <div className="chatbot-initial-content">
        
        {/* Welcome Step */}
        {currentStep === 'welcome' && (
          <div className="step-content">
            <div className="chatbot-avatar">💬</div>
            <h2>ברוכים הבאים לצ'אטבוט של Mentalica</h2>
            <p className="subtitle">אנחנו כאן כדי לתמוך בך</p>
            <button 
              className="btn-primary" 
              onClick={() => setCurrentStep('email')}
            >
              בואו נתחיל
            </button>
          </div>
        )}

        {/* Email Step */}
        {currentStep === 'email' && (
          <div className="step-content">
            <div className="chatbot-avatar">✉️</div>
            <h2>אנא הזן/י את כתובת האימייל שלך</h2>
            <p className="subtitle">נשלח לך קוד אימות</p>
            <form onSubmit={handleSendOTP}>
              <input
                type="email"
                name="email"
                value={userData.email}
                onChange={handleInputChange}
                placeholder="your@email.com"
                required
                disabled={isLoading}
              />
              {error && <div className="error-message">{error}</div>}
              <button 
                type="submit" 
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'שולח...' : 'שלח קוד אימות'}
              </button>
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => setCurrentStep('welcome')}
              >
                חזרה
              </button>
            </form>
          </div>
        )}

        {/* OTP Code Step */}
        {currentStep === 'code' && (
          <div className="step-content">
            <div className="chatbot-avatar">🔑</div>
            <h2>הזן/י את קוד האימות</h2>
            <p className="subtitle">שלחנו קוד בן 6 ספרות לכתובת {userData.email}</p>
            <form onSubmit={handleVerifyOTP}>
              <input
                type="text"
                name="code"
                value={userData.code}
                onChange={handleInputChange}
                placeholder="000000"
                maxLength="6"
                pattern="[0-9]{6}"
                required
                disabled={isLoading}
              />
              {error && <div className="error-message">{error}</div>}
              <button 
                type="submit" 
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'מאמת...' : 'אמת קוד'}
              </button>
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => {
                  setCurrentStep('email');
                  setUserData(prev => ({ ...prev, code: '' }));
                }}
              >
                שנה אימייל
              </button>
            </form>
          </div>
        )}

        {/* User Info Step (for new users) */}
        {currentStep === 'userInfo' && (
          <div className="step-content">
            <div className="chatbot-avatar">👤</div>
            <h2>ספר/י לנו עליך</h2>
            <p className="subtitle">נשמח להכיר אותך</p>
            <form onSubmit={handleSubmitUserInfo}>
              <input
                type="text"
                name="fullName"
                value={userData.fullName}
                onChange={handleInputChange}
                placeholder="שם מלא או כינוי"
                required
                disabled={isLoading}
              />
              <select
                name="gender"
                value={userData.gender}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              >
                <option value="">בחר/י מגדר</option>
                <option value="זכר">זכר</option>
                <option value="נקבה">נקבה</option>
                <option value="אחר">אחר</option>
                <option value="מעדיף/ה לא לציין">מעדיף/ה לא לציין</option>
              </select>
              <input
                type="number"
                name="birthYear"
                value={userData.birthYear}
                onChange={handleInputChange}
                placeholder="שנת לידה"
                min="1920"
                max={new Date().getFullYear()}
                required
                disabled={isLoading}
              />
              {error && <div className="error-message">{error}</div>}
              <button 
                type="submit" 
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'שומר...' : 'המשך'}
              </button>
            </form>
          </div>
        )}

        {/* Topic Selection Step */}
        {currentStep === 'topic' && (
          <div className="step-content">
            <div className="chatbot-avatar">💭</div>
            <h2>מה סוג המצוקה שלך?</h2>
            <p className="subtitle">בחר/י את הנושא שהכי מדבר אליך</p>
            
            {loadingTopics ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>טוען נושאים...</p>
              </div>
            ) : topics.length > 0 ? (
              <div className="topic-grid">
                {topics.map((topic) => (
                  <button
                    key={topic.id}
                    className={`topic-btn ${selectedTopic === topic.code ? 'selected' : ''}`}
                    onClick={() => handleTopicSelection(topic.code)}
                    disabled={isLoading}
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="error-message">
                לא ניתן לטעון נושאים כרגע. אנא נסה שוב מאוחר יותר.
              </div>
            )}
            
            {error && <div className="error-message">{error}</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatbotInitial;
