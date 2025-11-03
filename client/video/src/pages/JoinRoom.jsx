import React, { useState, useEffect } from 'react';
import EmojiPicker from 'emoji-picker-react';
import Controls from '../components/Controls';
import EmojiFloatContainer from '../components/EmojiFloatContainer';
import ParticipantsList from '../components/ParticipantsList';
import ParticipantVideo from '../components/ParticipantVideo';
import ChatInput from '../components/ChatInput';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useRoom } from '../hooks/useRoom';
import { useChat } from '../hooks/useChat';
import { useEmoji } from '../hooks/useEmoji';
import ScreenShareView from '../components/ScreenShareView';
import { useGalleryRecording } from '../hooks/useGalleryRecording';
import RecordingIndicator from '../components/RecordingIndicator';

export default function JoinRoom() {
  const [roomName, setRoomName] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  });
  const [identity, setIdentity] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [screenSharingParticipant, setScreenSharingParticipant] = useState(null);

  const {
    room,
    participants,
    dominantSpeakerSid,
    isConnecting,
    error,
    dataTrackRef,
    screenTrackRef,
    joinRoom,
    leaveRoom,
    startScreenShare: startScreenShareBase,
    stopScreenShare: stopScreenShareBase,
    toggleVideo: toggleVideoBase,
    toggleAudio: toggleAudioBase,
    setError
  } = useRoom();

  const { messages, sendMessage } = useChat(room, identity, dataTrackRef);
  const { flyingEmojis, sendEmoji } = useEmoji(room, dataTrackRef);
  const {
  isRecording,
  recordingTime,
  recordedBlob,
  startRecording,
  stopRecording,
  downloadRecording,
  formatTime
} = useGalleryRecording();
  // האזנה לשיתוף מסך
// 🖥️ האזנה לשיתוף מסך
useEffect(() => {
  if (!room) return;

  console.log('🖥️ מאזין לשיתוף מסך ממשתתפים...');

  // ✅ בדיקת tracks קיימים של משתתפים רחוקים
  room.participants.forEach(participant => {
    participant.videoTracks.forEach(publication => {
      if (publication.track && publication.track.name === 'screen') {
        console.log('📺 מצאתי screen track קיים מ-', participant.identity);
        setScreenSharingParticipant(participant);
      }
    });

    // ✅ מאזינים ל-tracks חדשים
    participant.on('trackSubscribed', (track) => {
      console.log('🎧 Track חדש:', track.kind, track.name);
      if (track.kind === 'video' && track.name === 'screen') {
        console.log('📺 משתתף מתחיל לשתף מסך:', participant.identity);
        setScreenSharingParticipant(participant);
      }
    });

    participant.on('trackUnsubscribed', (track) => {
      console.log('🚫 Track הוסר:', track.kind, track.name);
      if (track.kind === 'video' && track.name === 'screen') {
        setScreenSharingParticipant(prev => {
          if (prev?.sid === participant.sid) return null;
          return prev;
        });
      }
    });
  });

  // ✅ בדיקה אם המשתמש המקומי משתף
  room.localParticipant.videoTracks.forEach(publication => {
    if (publication.track && publication.track.name === 'screen') {
      console.log('✅ אני משתף/ת מסך');
      setScreenSharingParticipant(room.localParticipant);
      setScreenSharing(true);
    }
  });

  // ✅ מאזין למשתתפים חדשים
  room.on('participantConnected', (participant) => {
    console.log('🆕 משתתף חדש:', participant.identity);
    
    participant.on('trackSubscribed', (track) => {
      if (track.kind === 'video' && track.name === 'screen') {
        console.log('📺 המשתתף החדש משתף מסך');
        setScreenSharingParticipant(participant);
      }
    });

    participant.on('trackUnsubscribed', (track) => {
      if (track.kind === 'video' && track.name === 'screen') {
        setScreenSharingParticipant(prev => {
          if (prev?.sid === participant.sid) return null;
          return prev;
        });
      }
    });
  });

  return () => {
    console.log('🧹 ניקוי מאזיני שיתוף מסך');
  };
}, [room, participants]);

  useEffect(() => {
    if (!room) return;

    console.log('👂 מוסיף מאזינים ל-local tracks');

    function setupLocalTrackListeners() {
      let videoEnabled = true;
      let audioEnabled = true;

      room.localParticipant.videoTracks.forEach(publication => {
        const track = publication.track;
        if (track && track.name !== 'screen') {
          track.on('enabled', () => {
            console.log('✅ מצלמה הופעלה (event)');
            setVideoEnabled(true);
          });

          track.on('disabled', () => {
            console.log('❌ מצלמה כובתה (event)');
            setVideoEnabled(false);
          });

          videoEnabled = track.isEnabled;
        }
      });

      room.localParticipant.audioTracks.forEach(publication => {
        const track = publication.track;
        if (track) {
          track.on('enabled', () => {
            console.log('✅ מיקרופון הופעל (event)');
            setAudioEnabled(true);
          });

          track.on('disabled', () => {
            console.log('❌ מיקרופון כובה (event)');
            setAudioEnabled(false);
          });

          audioEnabled = track.isEnabled;
        }
      });

      // ✅ עדכון state רק פעם אחת בסוף - למנוע re-render מיותר
      setVideoEnabled(videoEnabled);
      setAudioEnabled(audioEnabled);
    }

    setupLocalTrackListeners();

    return () => {
      console.log('🧹 מסיר מאזינים מ-local tracks');
      
      room.localParticipant.videoTracks.forEach(publication => {
        const track = publication.track;
        if (track && track.name !== 'screen') {
          track.removeAllListeners('enabled');
          track.removeAllListeners('disabled');
        }
      });

      room.localParticipant.audioTracks.forEach(publication => {
        const track = publication.track;
        if (track) {
          track.removeAllListeners('enabled');
          track.removeAllListeners('disabled');
        }
      });
    };
  }, [room]);

  async function handleJoin() {
    const success = await joinRoom(roomName, identity);
    console.log('Join room success:', success);
    return success;
  }

  function handleLeaveRoom() {
    leaveRoom();
    setVideoEnabled(true);
    setAudioEnabled(true);
    setScreenSharing(false);
    setChatOpen(false);
    setShowEmojiPicker(false);
    setParticipantsOpen(false);
  }
  async function handleStartRecording() {
  const success = await startRecording(room, participants);
  if (!success) {
    setError('❌ לא ניתן להתחיל הקלטה');
  }
}

function handleStopRecording() {
  stopRecording();
}
  useEffect(() => {
  if (screenSharingParticipant) {
    console.log('📺 מציג שיתוף מסך');
  } else {
    console.log('📹 חזרה לתצוגה רגילה');
  }
}, [screenSharingParticipant]);

  function handleToggleVideo() {
    toggleVideoBase();
  }

  function handleToggleAudio() {
    toggleAudioBase();
  }

 async function handleStartScreenShare() {
  const success = await startScreenShareBase();
  if (success) {
    setScreenSharing(true);
    setScreenSharingParticipant(room.localParticipant);  // השורה החשובה!
    if (screenTrackRef.current) {
      screenTrackRef.current.mediaStreamTrack.onended = handleStopScreenShare;
    }
  }
}

async function handleStopScreenShare() {
  await stopScreenShareBase();
  setScreenSharing(false);
  setScreenSharingParticipant(prev => {
    if (prev?.sid === room?.localParticipant?.sid) return null;
    return prev;
  });
}

  function handleEmojiClick(emoji) {
    sendEmoji(emoji);
    setShowEmojiPicker(false);
  }

  return (
    <div className={`room-container ${chatOpen ? 'chat-open' : ''}`}>
      <ErrorMessage 
        text={error} 
        onClose={() => setError('')}
        type={error.includes('⚠️') ? 'warning' : 'error'}  
        autoClose={true}      
        duration={5000}       
      />

      {isConnecting && <LoadingSpinner text="מתחבר לחדר..." />}
{isRecording && (
  <RecordingIndicator 
    recordingTime={recordingTime}
    formatTime={formatTime}
  />
)}
      {!room ? (
        <div className="join-screen">
          <h2>🎥 הצטרפות לחדר וידאו</h2>
          <input 
            value={roomName} 
            onChange={e => setRoomName(e.target.value)}
            placeholder="שם החדר"
            disabled={isConnecting}
          />
          <input 
            value={identity} 
            onChange={e => setIdentity(e.target.value)}
            placeholder="מייל "
            disabled={isConnecting}
            onKeyDown={e => e.key === 'Enter' && !isConnecting && handleJoin()}
          />
          <button 
            onClick={handleJoin}
            disabled={isConnecting || !roomName.trim() || !identity.trim()}
            style={{
              opacity: (isConnecting || !roomName.trim() || !identity.trim()) ? 0.5 : 1,
              cursor: (isConnecting || !roomName.trim() || !identity.trim()) ? 'not-allowed' : 'pointer'
            }}
          >
            {isConnecting ? 'מתחבר...' : 'הצטרף לשיחה'}
          </button>
        </div>
      ) : (
        <>
          {screenSharingParticipant && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 1000,
              background: 'rgba(0,0,0,0.95)',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ScreenShareView 
                participant={screenSharingParticipant}
              />
              
             <button
  onClick={() => {
    const isLocalSharing = screenSharingParticipant?.sid === room?.localParticipant?.sid;
    
    if (isLocalSharing) {
      // רק אם אני משתף - עוצר את השיתוף
      handleStopScreenShare();
    } else {
      // אם מישהו אחר משתף - רק סוגר את התצוגה
      setScreenSharingParticipant(null);
    }
  }}
  style={{
    position: 'absolute',
    top: '20px',
    right: '20px',
    background: 'rgba(255, 65, 108, 0.9)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    fontSize: '24px',
    cursor: 'pointer',
    zIndex: 1001,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    transition: 'all 0.3s ease'
  }}
>
  ✕
</button>
            </div>
          )}

          <div className="video-area">
            <div className="participants-container">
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
              
              <EmojiFloatContainer flyingEmojis={flyingEmojis} />
            </div>

           <Controls
  toggleVideo={handleToggleVideo}
  toggleAudio={handleToggleAudio}
  startScreenShare={handleStartScreenShare}
  stopScreenShare={handleStopScreenShare}
  leaveRoom={handleLeaveRoom}
  videoEnabled={videoEnabled}
  audioEnabled={audioEnabled}
  screenSharing={screenSharing}
  chatOpen={chatOpen}
  setChatOpen={setChatOpen}
  setShowEmojiPicker={setShowEmojiPicker}
  participantsOpen={participantsOpen}
  setParticipantsOpen={setParticipantsOpen}
  roomName={roomName}
  disabled={!room}
  isRecording={isRecording}
  startRecording={handleStartRecording}
  stopRecording={handleStopRecording}
  recordedBlob={recordedBlob}
  downloadRecording={downloadRecording}
/>

            {participantsOpen && (
              <div className="participants-sidebar">
                <ParticipantsList 
                  participants={participants} 
                  dominantSpeakerSid={dominantSpeakerSid} 
                />
              </div>
            )}
          </div>

          {chatOpen && (
            <div className="chat-sidebar">
              <div className="chat-header" style={{
                padding: '15px 20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                background: 'rgba(0, 0, 0, 0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#4facfe' }}>
                  צ'אט החדר
                </h3>
                <span style={{ fontSize: '12px', color: '#ccc' }}>
                  {messages.length} הודעות
                </span>
              </div>
              
              <div className="messages-list">
                {messages.length === 0 ? (
                  <div style={{ 
                    textAlign: 'center', 
                    color: '#ccc', 
                    fontSize: '14px',
                    marginTop: '20px'
                  }}>
                    אין הודעות עדיין... התחילו לצ'אטט!
                  </div>
                ) : (
                 messages.map((msg, idx) => (
  <div 
    key={idx}
    style={{
      background: msg.isPrivate ? 
        'linear-gradient(135deg, rgba(255, 193, 7, 0.15) 0%, rgba(255, 152, 0, 0.15) 100%)' :
        'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      padding: '12px 16px',
      borderRadius: '15px',
      border: msg.isPrivate ? 
        '1px solid rgba(255, 193, 7, 0.3)' : 
        '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '4px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
  <b style={{ color: '#4facfe', fontSize: '13px' }}>
    {msg.from}
  </b>
  {msg.isPrivate && (
    <>
      <span style={{ fontSize: '10px', color: '#ffc107' }}>→</span>
      <span style={{ fontSize: '11px', color: '#ffc107', fontWeight: '600' }}>
        {msg.recipient}
      </span>
      <span style={{ 
        fontSize: '9px', 
        background: 'rgba(255, 193, 7, 0.2)',
        color: '#ffc107',
        padding: '2px 6px',
        borderRadius: '8px',
        marginLeft: '4px'
      }}>
        🔒 פרטי
      </span>
    </>
  )}
</div>
                        {msg.timestamp && (
                          <span style={{ 
                            fontSize: '10px', 
                            color: '#ccc' 
                          }}>
                            {new Date(msg.timestamp).toLocaleTimeString('he-IL', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '14px' }}>
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
              
             <ChatInput 
  sendMessage={sendMessage} 
  disabled={!room}
  participants={participants}
  myIdentity={identity}
/>
            </div>
          )}

          {showEmojiPicker && (
            <div style={{
              position: 'absolute',
              bottom: chatOpen ? '20px' : '80px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9999,
              backgroundColor: 'white',
              borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '4px'
            }}>
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                skinTonesDisabled={true}
                searchDisabled={false}
                previewConfig={{ showPreview: false }}
                lazyLoadEmojis={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}