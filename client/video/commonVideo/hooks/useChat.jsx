//  @author chedvielbaz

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

  useEffect(() => {
    sessionStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (!room) return;

    function handleDataMessage(data) {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'chat') {
          // 🆕 סינון הודעות: ציבוריות או פרטיות אליי
          const isPublic = msg.recipient === 'כולם' || !msg.recipient;
          const isPrivateToMe = msg.recipient === identity;
          
          if (isPublic || isPrivateToMe) {
            console.log('📬 קיבלתי הודעה:', msg.text);
            setMessages(prev => [...prev, { 
              from: msg.from || 'משתתף', 
              text: msg.text,
              recipient: msg.recipient || 'כולם', // 🆕
              timestamp: msg.timestamp || Date.now(),
              isPrivate: !isPublic // 🆕
            }]);
          }
        }
      } catch (e) {
        console.error('הודעה לא תקינה:', e);
      }
    }

    function handleTrackSubscribed(track, publication, participant) {
      const participantName = participant?.identity || 'משתתף';
      console.log('🎧 Track subscribed:', track.kind, 'מ-', participantName);
      if (track.kind === 'data') {
        console.log('✅ מוסיף מאזין להודעות data');
        track.on('message', handleDataMessage);
      }
    }

    room.participants.forEach(p => {
      console.log('👤 מוסיף מאזינים למשתתף:', p.identity);
      p.on('trackSubscribed', handleTrackSubscribed);
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          console.log('📡 מצאתי DataTrack קיים, מוסיף מאזין');
          pub.track.on('message', handleDataMessage);
        }
      });
    });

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
  }, [room, identity]);

  // 🆕 sendMessage עם תמיכה ב-recipient
  function sendMessage(text, recipient = 'כולם') {
    if (!room || !dataTrackRef.current || !text.trim()) return false;
    
    try {
      const payload = { 
        type: 'chat', 
        text: text.trim(), 
        from: identity || 'אני',
        recipient: recipient, // 🆕
        timestamp: Date.now()
      };
      
      dataTrackRef.current.send(JSON.stringify(payload));
      
      // הוסף את ההודעה גם למסך שלך
      setMessages(prev => [...prev, { 
        from: payload.from, 
        text: payload.text,
        recipient: payload.recipient,
        timestamp: payload.timestamp,
        isPrivate: recipient !== 'כולם' // 🆕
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