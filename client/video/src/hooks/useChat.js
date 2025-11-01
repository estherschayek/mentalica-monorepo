import { useState, useEffect } from 'react';

export function useChat(room, identity, dataTrackRef) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('chatMessages');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!room) {
      setMessages([]);
      sessionStorage.removeItem('chatMessages');
    }
  }, [room]);

  // שמירת הודעות ב-sessionStorage בכל שינוי
  useEffect(() => {
    sessionStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  // טיפול בהודעות נכנסות דרך Data Track
  useEffect(() => {
    if (!room) return;

    function handleDataMessage(data) {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'chat') {
          console.log('📬 קיבלתי הודעת צ\'אט:', msg.text, 'מ-', msg.from);
          setMessages(prev => [...prev, { 
            from: msg.from || 'משתתף', 
            text: msg.text,
            timestamp: msg.timestamp || Date.now()
          }]);
        }
      } catch (e) {
        console.error('הודעה לא תקינה:', e);
      }
    }

    // 🆕 פונקציה שמטפלת ב-track חדש שנרשם
    function handleTrackSubscribed(track, publication, participant) {
      const participantName = participant?.identity || 'משתתף';
      console.log('🎧 Track subscribed:', track.kind, 'מ-', participantName);
      if (track.kind === 'data') {
        console.log('✅ מוסיף מאזין להודעות data');
        track.on('message', handleDataMessage);
      }
    }

    // הוספת מאזינים לכל המשתתפים הקיימים
    room.participants.forEach(p => {
      console.log('👤 מוסיף מאזינים למשתתף:', p.identity);
      
      // מאזין ל-tracks חדשים
      p.on('trackSubscribed', handleTrackSubscribed);
      
      // מאזין ל-tracks קיימים
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          console.log('📡 מצאתי DataTrack קיים, מוסיף מאזין');
          pub.track.on('message', handleDataMessage);
        }
      });
    });

    // מאזין למשתתפים חדשים
    function handleParticipantConnected(participant) {
      console.log('🆕 משתתף חדש התחבר:', participant.identity);
      
      participant.on('trackSubscribed', handleTrackSubscribed);
      
      participant.dataTracks.forEach(pub => {
        if (pub.track) {
          console.log('📡 DataTrack של משתתף חדש, מוסיף מאזין');
          pub.track.on('message', handleDataMessage);
        }
      });
    }

    room.on('participantConnected', handleParticipantConnected);

    // ניקוי מאזינים בעת סגירה
    return () => {
      room.participants.forEach(p => {
        p.off('trackSubscribed', handleTrackSubscribed);
        
        p.dataTracks.forEach(pub => {
          if (pub.track) {
            pub.track.off('message', handleDataMessage);
          }
        });
      });
      room.off('participantConnected', handleParticipantConnected);
    };
  }, [room]);

  function sendMessage(text) {
    if (!room || !dataTrackRef.current || !text.trim()) return false;
    
    try {
      const payload = { 
        type: 'chat', 
        text: text.trim(), 
        from: identity || 'אני',
        timestamp: Date.now()
      };
      
      dataTrackRef.current.send(JSON.stringify(payload));
      
      // הוסף את ההודעה גם למסך שלך
      setMessages(prev => [...prev, { 
        from: payload.from, 
        text: payload.text,
        timestamp: payload.timestamp
      }]);
      
      return true;
    } catch (e) {
      console.error('שגיאה בשליחת הודעה:', e);
      return false;
    }
  }

  function clearMessages() {
    setMessages([]);
    sessionStorage.removeItem('chatMessages');
  }

  return {
    messages,
    sendMessage,
    clearMessages
  };
}