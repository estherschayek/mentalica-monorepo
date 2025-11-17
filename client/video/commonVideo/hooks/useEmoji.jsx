//  @author chedvielbaz

import { useState, useEffect } from 'react';

export function useEmoji(room, dataTrackRef) {
  const [flyingEmojis, setFlyingEmojis] = useState([]);

  // הוספת אמוג'י למסך
  function addEmoji(emojiChar) {
    const id = Date.now() + Math.random();
    const startLeft = 10 + Math.random() * 80;
    
    setFlyingEmojis(prev => [...prev, { 
      id, 
      emoji: emojiChar, 
      left: startLeft 
    }]);
    
    setTimeout(() => {
      setFlyingEmojis(prev => prev.filter(e => e.id !== id));
    }, 3000);
  }

  // שליחת אמוג'י לכל המשתתפים
  function sendEmoji(emoji) {
    const emojiChar = emoji.emoji;
    if (!dataTrackRef.current) return false;
    
    try {
      dataTrackRef.current.send(JSON.stringify({ 
        type: 'emoji', 
        emoji: emojiChar,
        timestamp: Date.now()
      }));
      
      // הוסף את האימוג'י גם למסך שלך
      addEmoji(emojiChar);
      
      return true;
    } catch (e) {
      console.error('שגיאה בשליחת אמוג\'י:', e);
      return false;
    }
  }

  // טיפול באמוג'ים נכנסים ממשתתפים אחרים
  useEffect(() => {
    if (!room) return;

    function handleEmojiMessage(data) {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'emoji') {
          console.log('📬 קיבלתי אימוג\'י:', msg.emoji);
          addEmoji(msg.emoji);
        }
      } catch (e) {
        console.error('הודעת אמוג\'י לא תקינה:', e);
      }
    }

    // 🆕 פונקציה שמטפלת ב-track חדש שנרשם
    function handleTrackSubscribed(track, publication, participant) {
      const participantName = participant?.identity || 'משתתף';
      console.log('🎧 Track subscribed:', track.kind, 'מ-', participantName);
      if (track.kind === 'data') {
        console.log('✅ מוסיף מאזין להודעות data');
        track.on('message', handleEmojiMessage);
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
          pub.track.on('message', handleEmojiMessage);
        }
      });
    });

    // מאזין למשתתפים חדשים שיצטרפו
    function handleParticipantConnected(participant) {
      console.log('🆕 משתתף חדש התחבר:', participant.identity);
      
      participant.on('trackSubscribed', handleTrackSubscribed);
      
      participant.dataTracks.forEach(pub => {
        if (pub.track) {
          console.log('📡 DataTrack של משתתף חדש, מוסיף מאזין');
          pub.track.on('message', handleEmojiMessage);
        }
      });
    }

    room.on('participantConnected', handleParticipantConnected);

    // ניקוי מאזינים
    return () => {
      room.participants.forEach(p => {
        p.off('trackSubscribed', handleTrackSubscribed);
        
        p.dataTracks.forEach(pub => {
          if (pub.track) {
            pub.track.off('message', handleEmojiMessage);
          }
        });
      });
      room.off('participantConnected', handleParticipantConnected);
    };
  }, [room]);

  return {
    flyingEmojis,
    addEmoji,
    sendEmoji
  };
}