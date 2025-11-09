import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import AssistantBubble from './AssistantBubble';
import TopicItem from './ChatTopics/TopicItem';
import useChatStore from '../stores/chatStore';
/**
 * ChatbotInitial Component
 * Handles user identification via OTP and topic selection
 * Full-page component (not a popup)
 * Styles are imported in App.jsx (chatbot.css)
 */
const ChatbotInitial = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState('welcome'); // welcome, email, code, topic
  const [userData, setUserD] = useState({
    email: '',
    code: '',
    fullName: '',
    gender: '',
    birthYear: '',
  });
  const [selectedTopic, setSelectedT] = useState('');
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [topics, setTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const { setUserData, setSelectedTopic } = useChatStore();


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
    setUserD(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  // Show registration form with SweetAlert
  const showRegistrationForm = async () => {
    const result = await Swal.fire({
      title: 'אינך רשום/ה עדיין',
      html: `
        <p style="margin-bottom: 20px;">אנא מלא/י את הפרטים הבאים להרשמה</p>
        <form id="registrationForm" style="text-align: right;">
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">אימייל</label>
            <input 
              type="email" 
              id="regEmail" 
              class="swal2-input" 
              value="${userData.email}"
              readonly
              style="width: 85%; background: #f5f5f5;"
            />
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">שם או כינוי</label>
            <input 
              type="text" 
              id="regName" 
              class="swal2-input" 
              placeholder="שם או כינוי"
              required
              style="width: 85%;"
            />
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">מגדר</label>
            <select id="regGender" class="swal2-select" required style="width: 85%;">
              <option value="">בחר/י מגדר</option>
              <option value="זכר">זכר</option>
              <option value="נקבה">נקבה</option>
              <option value="אחר">אחר</option>
            </select>
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">שנת לידה</label>
            <input 
              type="number" 
              id="regBirthYear" 
              class="swal2-input" 
              placeholder="1990"
              min="1920"
              max="${new Date().getFullYear()}"
              required
              style="width: 85%;"
            />
          </div>
        </form>
      `,
      showCancelButton: true,
      confirmButtonText: 'הירשם/י',
      cancelButtonText: 'ביטול',
      confirmButtonColor: '#667eea',
      cancelButtonColor: '#d33',
      preConfirm: () => {
        const fullName = document.getElementById('regName').value;
        const gender = document.getElementById('regGender').value;
        const birthYear = document.getElementById('regBirthYear').value;
        const email = document.getElementById('regEmail').value;

        if (!fullName || !gender || !birthYear || !email) {
          Swal.showValidationMessage('אנא מלא/י את כל השדות');
          return false;
        }

        return { fullName, gender, birthYear, email};
      }
    });

    if (result.isConfirmed && result.value) {
      await handleRegister(result.value);
    }
  };

  // Handle user registration
  const handleRegister = async (registrationData) => {
    try {
      Swal.fire({
        title: 'מבצע הרשמה...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          fullName: registrationData.fullName,
          gender: registrationData.gender,
          birthYear: parseInt(registrationData.birthYear),
        }),
      });
       setUserData(userData);
      const data = await response.json();

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: 'הרשמה הושלמה בהצלחה!',
          text: 'כעת תוכל/י לקבל קוד אימות באימייל',
          confirmButtonText: 'המשך',
          confirmButtonColor: '#667eea',
        });

        // Return to email step to send OTP
        setCurrentStep('email');
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'שגיאה בהרשמה',
          text: data.message || 'אנא נסה/י שנית',
          confirmButtonText: 'אישור',
          confirmButtonColor: '#667eea',
        });
      }
    } catch (error) {
      console.error('Error registering:', error);
      await Swal.fire({
        icon: 'error',
        title: 'שגיאה',
        text: 'שגיאת תקשורת עם השרת',
        confirmButtonText: 'אישור',
        confirmButtonColor: '#667eea',
      });
    }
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
        if (data.requiresRegistration) {
          // User not registered - show registration form
          setIsLoading(false);
          await showRegistrationForm();
        } else {
          // OTP sent - proceed to code verification
          setCurrentStep('code');
        }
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
        // User verified - proceed to topic selection
        setUserId(data.user.id);
        setCurrentStep('topic');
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

  // Step 3: Start conversation with selected topic
  const handleTopicSelection = async (topic) => {
    setSelectedT(topic);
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

  const handleTopicClick = async (topic) => {
    setSelectedT(topic);
    setIsLoading(true);
    setError('');
    setSelectedTopic(topic);
    try {
      // Fetch the flow by topic
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_API_URL || 'http://localhost:3004'}/api/chat/flow/${encodeURIComponent(topic)}`);
      const data = await response.json();
      
      
      if (data.success && data.flow) {
        console.log('Loaded flow:', data.flow);

        // Optionally: store the flow globally or pass it on
        if (onComplete) {
          onComplete({ userId, flow: data.flow, topic: selectedTopic }); // or pass the entire flow
        }
      } else {
        setError(data.message || 'לא נמצא תרחיש שיחה עבור נושא זה');
      }
    } catch (error) {
      console.error('Error fetching flow:', error);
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
                  setUserD(prev => ({ ...prev, code: '' }));
                }}
              >
                שנה אימייל
              </button>
            </form>
          </div>
        )}

        {/* Topic Selection Step */}
        {currentStep === 'topic' && (
          <div className="step-content topic-selection">
            <AssistantBubble
              message="שלום! אני כאן כדי לעזור לך"
              className="assistant-bubble-topics"
            />

            <div className="topic-title">
              <h2>בחר/י נושא לשיחה</h2>
            </div>

            {loadingTopics ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>טוען נושאים...</p>
              </div>
            ) : topics.length > 0 ? (
              <div className="topic-items">
                {topics.map((topic) => (
                  <TopicItem
                    key={topic.id}
                    topic={topic.label}
                    onClick={() => handleTopicClick(topic.label)} // use label instead of code if your endpoint uses the name
                    disabled={isLoading}
                  />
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
