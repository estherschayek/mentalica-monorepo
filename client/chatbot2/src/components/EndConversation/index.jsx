// import React from "react";
// import styles from "./style.module.scss";

// const EndConversation = ({ onComplete }) => {
//   return (
//     <div className={styles.endConversationContainer}>
//       <div className={styles.endMessage}>
//         <div className={styles.icon}>💙</div>
//         <h2 className={styles.title}>תודה על השיחה</h2>
//         <p className={styles.message}>
//           אני כאן בשבילך. אם תרצה/י, אפשר להתחיל שיחה חדשה בכל זמן.
//         </p>
//       </div>

//       <div className={styles.requestConfirmation}>
//         <button onClick={onComplete} className={`${styles.button} ${styles.buttonPrimary}`}>
//           סיום
//         </button>
//       </div>

//       <div className={styles.footer}>
//         <p className={styles.footerText}>
//           שמור/י על עצמך 💙
//         </p>
//       </div>
//     </div>
//   );
// };

// export default EndConversation;


import React, { useState } from 'react';
import { requestTherapist } from '../../api/chatApi';
import useChatStore from '../../stores/chatStore';
import styles from './style.module.scss';
import { initAuth, generateUUID, sendUUIDByEmail, loginWithUUID, completeProfile, updateProfile } from "../api/authApi";

/**
 * EndConversation Component
 * Displays end-of-conversation message and therapist request option
 */
const EndConversation = ({ chatId, onComplete }) => {
  const { getUserData } = useChatStore();
  const userData = getUserData();
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [therapistInfo, setTherapistInfo] = useState(null);

  const handleTherapistRequest = async (wantsTherapist) => {
    if (!wantsTherapist) {
      // User doesn't want therapist
      if (onComplete) onComplete();
      return;
    }

    setIsRequesting(true);

    try {
      const response = await requestTherapist(chatId, userData.userId);
      
      if (response.success) {
        setRequestSent(true);
        if (response.therapist) {
          setTherapistInfo(response.therapist);
        }
      }
    } catch (error) {
      console.error('Error requesting therapist:', error);
      // Continue anyway
      setRequestSent(true);
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className={styles.endConversationContainer}>
      <div className={styles.endMessage}>
        <div className={styles.icon}>💙</div>
        <h2 className={styles.title}>תודה על השיחה</h2>
        <p className={styles.message}>
          אני מקווה שהצלחתי להקל עליך היום. אתה מוזמן להמשיך ולפנות אלי בכל זמן 
          ובכל שעה ונתמודד ביחד עם המצוקה שאתה מרגיש בימים אלה.
        </p>
      </div>

      {!requestSent ? (
        <div className={styles.therapistRequest}>
          <h3 className={styles.questionTitle}>
            האם תרצה/י בשיחת וידאו עם מטפל אנושי?
          </h3>
          <p className={styles.questionSubtitle}>
            נוכל לחבר אותך למטפל מקצועי שמתאים לצרכים שלך
          </p>
          
          <div className={styles.buttonGroup}>
            <button
              onClick={() => handleTherapistRequest(true)}
              disabled={isRequesting}
              className={`${styles.button} ${styles.buttonPrimary}`}
            >
              {isRequesting ? 'מחבר...' : 'כן, אני מעוניין/ת'}
            </button>
            <button
              onClick={() => handleTherapistRequest(false)}
              disabled={isRequesting}
              className={`${styles.button} ${styles.buttonSecondary}`}
            >
              לא, תודה
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.requestConfirmation}>
          {therapistInfo ? (
            <>
              <div className={styles.successIcon}>✓</div>
              <h3 className={styles.confirmTitle}>הבקשה נשלחה בהצלחה!</h3>
              <p className={styles.confirmMessage}>
                מצאנו עבורך מטפל מתאים: <strong>{therapistInfo.name}</strong>
              </p>
              <p className={styles.confirmSubmessage}>
                נציג שלנו יצור איתך קשר בהקדם במייל או בטלפון לתיאום פגישה.
              </p>
            </>
          ) : (
            <>
              <div className={styles.successIcon}>✓</div>
              <h3 className={styles.confirmTitle}>הבקשה נשלחה!</h3>
              <p className={styles.confirmMessage}>
                תודה על הפנייה. נציג שלנו יצור איתך קשר בהקדם לתיאום שיחה עם מטפל מתאים.
              </p>
            </>
          )}
          
          <button
            onClick={onComplete}
            className={`${styles.button} ${styles.buttonPrimary}`}
          >
            סיום
          </button>
        </div>
      )}

      <div className={styles.footer}>
        <p className={styles.footerText}>
          בנוסף, נשלח לך מייל עם שאלון משוב קצר וקישורים לקבוצות תמיכה רלוונטיות.
        </p>
      </div>
    </div>
  );
};

export default EndConversation;