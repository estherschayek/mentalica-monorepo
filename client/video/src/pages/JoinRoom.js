import React, { useState, useRef, useEffect } from 'react';
import Video, { LocalDataTrack, LocalVideoTrack } from 'twilio-video';
import Controls from '../components/Controls';
import EmojiFloatContainer from '../components/EmojiFloatContainer';
import ParticipantsList from '../components/ParticipantsList';
import ParticipantVideo from '../components/ParticipantVideo';
import ChatInput from '../components/ChatInput';

// קומפוננטת JoinRoom – מנהלת את החיבור לחדר הווידאו
// מטפלת בהצטרפות לחדר, ניהול משתתפים, הודעות, אמוג'ים ושיתוף מסך
export default function JoinRoom() {
  // סטייט לניהול שם החדר, שם המשתמש, הודעות, משתתפים וסטטוסים
  const [roomName, setRoomName] = useState('');
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('chatMessages');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [identity, setIdentity] = useState('');
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [dominantSpeakerSid, setDominantSpeakerSid] = useState(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [flyingEmojis, setFlyingEmojis] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);

  const dataTrackRef = useRef(null);
  const screenTrackRef = useRef(null);

  // פונקציה להצטרפות לחדר – יוצרת מסלולי וידאו ואודיו, ומתחברת לחדר באמצעות Twilio
  async function join() {
    if (!roomName.trim() || !identity.trim()) {
      alert('נא למלא שם חדר ושם משתמש');
      return;
    }
    try {
      if (!dataTrackRef.current) dataTrackRef.current = new LocalDataTrack();
      const localTracks = await Video.createLocalTracks({ audio: true, video: { width: 640 } });
      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      const res = await fetch(`http://localhost:3001/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}`);
      if (!res.ok) throw new Error(`Token server error: ${res.status}`);
      const data = await res.json();

      const connectedRoom = await Video.connect(data.token, {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
      });

      // עדכון סטייט עם החדר והמשתתפים
      setRoom(connectedRoom);
      setParticipants([connectedRoom.localParticipant]);
      connectedRoom.participants.forEach(handleParticipantConnected);
      connectedRoom.on('participantConnected', handleParticipantConnected);
      connectedRoom.on('participantDisconnected', handleParticipantDisconnected);
      connectedRoom.on('dominantSpeakerChanged', p => setDominantSpeakerSid(p ? p.sid : null));
    } catch (e) {
      console.error(e);
      alert('לא ניתן להצטרף לחדר. בדקי את שרת הטוקנים וההרשאות למצלמה/מיקרופון.');
    }
  }

  // useEffect לניהול הודעות ונתוני צ'אט מכל המשתתפים
  useEffect(() => {
    if (!room) return;

    function handleDataMessage(data) {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'chat') {
          setMessages(prev => [...prev, { from: msg.from || 'משתתף', text: msg.text }]);
        } else if (msg.type === 'emoji') {
          addEmoji(msg.emoji);
        }
      } catch (e) {
        console.error('Invalid data message:', e);
      }
    }

    room.participants.forEach(p => {
      p.dataTracks.forEach(pub => {
        if (pub.track) pub.track.on('message', handleDataMessage);
      });
    });

    room.on('participantConnected', participant => {
      participant.dataTracks.forEach(pub => {
        if (pub.track) pub.track.on('message', handleDataMessage);
      });
    });

    return () => {
      room.participants.forEach(p => {
        p.dataTracks.forEach(pub => {
          if (pub.track) pub.track.off('message', handleDataMessage);
        });
      });
    };
  }, [room]);

  // שמירת ההודעות ב-sessionStorage
  useEffect(() => {
    sessionStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  // פונקציות לניהול משתתפים והודעות
  function handleParticipantConnected(participant) {
    setParticipants(prev => [...prev, participant]);
    participant.dataTracks.forEach(pub => {
      if (pub.track) {
        pub.track.on('message', data => {
          const msg = JSON.parse(data);
          if (msg.type === 'emoji') addEmoji(msg.emoji);
        });
      }
    });
  }

  function handleParticipantDisconnected(participant) {
    setParticipants(prev => prev.filter(p => p.sid !== participant.sid));
  }

  // פונקציות לטיפול באמוג'ים
  function addEmoji(emoji) {
    const id = Date.now();
    const startLeft = 10 + Math.random() * 80;
    setFlyingEmojis(prev => [...prev, { id, emoji, left: startLeft }]);
    setTimeout(() => setFlyingEmojis(prev => prev.filter(e => e.id !== id)), 3000);
  }

  function sendEmoji(emoji) {
    if (!dataTrackRef.current) return;
    dataTrackRef.current.send(JSON.stringify({ type: 'emoji', emoji }));
    addEmoji(emoji);
  }

  // שליחת הודעה בצ'אט
  function sendMessage(text) {
    if (!room || !dataTrackRef.current) return;
    const payload = { type: 'chat', text, from: identity || 'אני' };
    dataTrackRef.current.send(JSON.stringify(payload));
    setMessages(prev => [...prev, { from: payload.from, text: payload.text }]);
  }

  // עזיבת החדר – ניקוי מסלולים והסרת סטייט
  function leaveRoom() {
    if (!room) return;
    room.localParticipant.tracks.forEach(pub => {
      const track = pub.track;
      if (track?.stop) track.stop();
      pub.unpublish();
    });
    room.disconnect();
    try {
      room.off('participantConnected', handleParticipantConnected);
      room.off('participantDisconnected', handleParticipantDisconnected);
      room.off('dominantSpeakerChanged');
    } catch {}
    setRoom(null);
    setParticipants([]);
    setDominantSpeakerSid(null);
    setScreenSharing(false);
    setVideoEnabled(true);
    setAudioEnabled(true);
    setMessages([]);
    sessionStorage.removeItem('chatMessages');
    setChatOpen(false);
  }

  // פונקציות להפעלה/כיבוי מצלמה ומיקרופון
  function toggleVideo() {
    if (!room) return;
    const pub = Array.from(room.localParticipant.videoTracks.values())[0];
    if (!pub) return;
    const track = pub.track;
    track.isEnabled ? track.disable() : track.enable();
    setVideoEnabled(track.isEnabled);
  }

  function toggleAudio() {
    if (!room) return;
    const pub = Array.from(room.localParticipant.audioTracks.values())[0];
    if (!pub) return;
    const track = pub.track;
    track.isEnabled ? track.disable() : track.enable();
    setAudioEnabled(track.isEnabled);
  }

  // פונקציות לשיתוף מסך
  async function startScreenShare() {
    if (!room) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia();
      const screenTrack = new LocalVideoTrack(stream.getTracks()[0]);
      screenTrackRef.current = screenTrack;
      await room.localParticipant.publishTrack(screenTrack);
      setScreenSharing(true);
      screenTrack.mediaStreamTrack.onended = stopScreenShare;
    } catch (e) {
      console.error('Error sharing screen:', e);
    }
  }

  async function stopScreenShare() {
    if (!screenTrackRef.current || !room) return;
    try {
      await room.localParticipant.unpublishTrack(screenTrackRef.current);
      screenTrackRef.current.stop();
    } catch (e) {
      console.error('Error stopping screen share:', e);
    } finally {
      screenTrackRef.current = null;
      setScreenSharing(false);
    }
  }

  // העתקת קישור הזמנה
  function copyInviteLink() {
    const url = `${window.location.origin}?room=${encodeURIComponent(roomName)}`;
    if (navigator.share) {
      navigator.share({ url, title: 'הזמנה לשיחה', text: 'הצטרפו לחדר הווידאו' }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url)
        .then(() => alert('קישור הועתק!'))
        .catch(() => alert('שגיאה בהעתקה'));
    }
  }

  // רנדרינג של החדר או מסך הכניסה
  return (
    <div className={`room-container ${chatOpen ? 'chat-open' : ''}`} style={{ display: 'flex', flexDirection: chatOpen ? 'row' : 'column' }}>
      {/* אם לא מחוברים – מסך כניסה */}
      {!room ? (
  <div className="join-screen">
    <h2>🎥 הצטרפות לחדר וידאו</h2>
    <input 
      value={roomName} 
      onChange={e => setRoomName(e.target.value)} 
      placeholder="שם החדר" 
    />
    <input 
      value={identity} 
      onChange={e => setIdentity(e.target.value)} 
      placeholder="השם שלך" 
    />
    <button onClick={join}>הצטרף לשיחה</button>
  </div>
      ) : (
        <>
          {/* אזור הווידאו */}
          <div className="video-area" style={{ flex: chatOpen ? '0 0 70%' : '1', transition: 'flex 0.3s ease' }}>
            <div className="participants-container">
              {/* תצוגת וידאו משתתפים */}
              {participants.length === 1 ? (
                <ParticipantVideo
                  key={participants[0].sid}
                  participant={participants[0]}
                  isLocal={participants[0].sid === room.localParticipant.sid}
                  isDominant={participants[0].sid === dominantSpeakerSid}
                  isMain={true}
                />
              ) : (
                <div className="grid-video">
                  {participants.map(p => (
                    <ParticipantVideo
                      key={p.sid}
                      participant={p}
                      isLocal={p.sid === room.localParticipant.sid}
                      isDominant={p.sid === dominantSpeakerSid}
                      isMain={false}
                    />
                  ))}
                </div>
              )}
              {/* אמוג'ים עפים למעלה */}
              <EmojiFloatContainer flyingEmojis={flyingEmojis} />
            </div>

            {/* כפתורי שליטה */}
            <Controls
              toggleVideo={toggleVideo}
              toggleAudio={toggleAudio}
              startScreenShare={startScreenShare}
              stopScreenShare={stopScreenShare}
              sendEmoji={sendEmoji}
              leaveRoom={leaveRoom}
              copyInviteLink={copyInviteLink}
              videoEnabled={videoEnabled}
              audioEnabled={audioEnabled}
              screenSharing={screenSharing}
              chatOpen={chatOpen}
              setChatOpen={setChatOpen}
            />

            {/* רשימת משתתפים */}
            <ParticipantsList participants={participants} dominantSpeakerSid={dominantSpeakerSid} />
          </div>

          {/* צד צ'אט */}
          {chatOpen && (
            <div className="chat-sidebar" style={{ flex: '0 0 30%', transition: 'flex 0.3s ease' }}>
              <div className="messages-list">
                {messages.map((msg, idx) => (
                  <div key={idx} style={{ marginBottom: 8 }}>
                    <b>{msg.from}:</b> {msg.text}
                  </div>
                ))}
              </div>
              <ChatInput sendMessage={sendMessage} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
