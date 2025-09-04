import { useState, useEffect } from 'react';

export function useEmoji(room, dataTrackRef) {
  const [flyingEmojis, setFlyingEmojis] = useState([]);

  // הוספת אמוג'י למסך
  function addEmoji(emojiChar) {
    const id = Date.now() + Math.random(); // מפתח ייחודי יותר
    const startLeft = 10 + Math.random() * 80;
    
    setFlyingEmojis(prev => [...prev, { 
      id, 
      emoji: emojiChar, 
      left: startLeft 
    }]);
    
    // הסרה אוטומטית אחרי 3 שניות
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
          addEmoji(msg.emoji);
        }
      } catch (e) {
        console.error('הודעת אמוג\'י לא תקינה:', e);
      }
    }

    // הוספת מאזינים לכל המשתתפים הקיימים
    room.participants.forEach(p => {
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          pub.track.on('message', handleEmojiMessage);
        }
      });
    });

    // מאזין למשתתפים חדשים
    function handleParticipantConnected(participant) {
      participant.dataTracks.forEach(pub => {
        if (pub.track) {
          pub.track.on('message', handleEmojiMessage);
        }
      });
    }

    room.on('participantConnected', handleParticipantConnected);

    // ניקוי מאזינים
    return () => {
      room.participants.forEach(p => {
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