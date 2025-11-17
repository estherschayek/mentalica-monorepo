import { useState, useEffect, useRef } from 'react';

export function useTimeManager(totalDuration = 60, isModerator = false) {
  const [participantTimes, setParticipantTimes] = useState({}); // { sid: { allocated: 360, used: 0, speaking: false } }
  const [currentSpeaker, setCurrentSpeaker] = useState(null);
  const intervalRef = useRef(null);

  // חישוב זמן מוקצב לכל משתתף
  function calculateAllocatedTime(participantCount) {
    if (participantCount <= 1) return totalDuration * 60; // seconds
    
    const moderatorShare = 0.1; // 10% למנחה
    const participantsShare = 1 - moderatorShare;
    
    // זמן לכל משתתף (לא כולל מנחה)
    const timePerParticipant = (totalDuration * 60 * participantsShare) / (participantCount - 1);
    
    return Math.floor(timePerParticipant);
  }

  // אתחול זמנים למשתתפים
  function initializeParticipants(participants) {
    const allocatedTime = calculateAllocatedTime(participants.length);
    
    const times = {};
    participants.forEach(p => {
      times[p.sid] = {
        allocated: allocatedTime,
        used: 0,
        speaking: false,
        role: p.identity.includes('moderator') ? 'moderator' : 'participant'
      };
    });
    
    setParticipantTimes(times);
  }

  // התחלת דיבור
  function startSpeaking(participantSid) {
    if (!isModerator && currentSpeaker && currentSpeaker !== participantSid) {
      console.log('⚠️ משתתף אחר כבר מדבר');
      return false;
    }

    setCurrentSpeaker(participantSid);
    setParticipantTimes(prev => ({
      ...prev,
      [participantSid]: {
        ...prev[participantSid],
        speaking: true
      }
    }));

    return true;
  }

  // עצירת דיבור
  function stopSpeaking(participantSid) {
    setCurrentSpeaker(null);
    setParticipantTimes(prev => ({
      ...prev,
      [participantSid]: {
        ...prev[participantSid],
        speaking: false
      }
    }));
  }

  // ספירת זמן דיבור
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (currentSpeaker) {
        setParticipantTimes(prev => {
          const updated = { ...prev };
          if (updated[currentSpeaker]) {
            const newUsed = updated[currentSpeaker].used + 1;
            
            // אם נגמר הזמן - עצור אוטומטית
            if (newUsed >= updated[currentSpeaker].allocated && !isModerator) {
              stopSpeaking(currentSpeaker);
              return prev;
            }

            updated[currentSpeaker] = {
              ...updated[currentSpeaker],
              used: newUsed
            };
          }
          return updated;
        });
      }
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [currentSpeaker, isModerator]);

  // העברת זמן בין משתתפים (רק מנחה)
  function transferTime(fromSid, toSid, seconds) {
    if (!isModerator) return false;

    setParticipantTimes(prev => {
      const from = prev[fromSid];
      const to = prev[toSid];

      if (!from || !to) return prev;

      const available = from.allocated - from.used;
      const actualTransfer = Math.min(seconds, available);

      return {
        ...prev,
        [fromSid]: {
          ...from,
          allocated: from.allocated - actualTransfer
        },
        [toSid]: {
          ...to,
          allocated: to.allocated + actualTransfer
        }
      };
    });

    return true;
  }

  // פורמט זמן (שניות → MM:SS)
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // קבלת יתרת זמן
  function getRemainingTime(participantSid) {
    const times = participantTimes[participantSid];
    if (!times) return 0;
    return Math.max(0, times.allocated - times.used);
  }

  return {
    participantTimes,
    currentSpeaker,
    initializeParticipants,
    startSpeaking,
    stopSpeaking,
    transferTime,
    formatTime,
    getRemainingTime
  };
}