import React, { useState, useEffect } from 'react';
import EmojiPicker from 'emoji-picker-react';
import Controls from '../../../commonVideo/components/Controls';
import EmojiFloatContainer from '../../../commonVideo/components/EmojiFloatContainer';
import ParticipantsList from '../components/ParticipantsList'; 
import ParticipantVideo from '../../../commonVideo/components/ParticipantVideo';
import ChatInput from '../../../commonVideo/components/ChatInput';
import ErrorMessage from '../../../commonVideo/components/ErrorMessage';
import LoadingSpinner from '../../../commonVideo/components/LoadingSpinner';
import { useRoom } from '../hooks/useRoom';
import { useChat } from '../../../commonVideo/Hook/useChat';
import { useEmoji } from '../../../commonVideo/Hook/useEmoji';
import ScreenShareView from '../../../commonVideo/components/ScreenShareView';
import { useGalleryRecording } from '../../../commonVideo/Hook/useGalleryRecording';
import RecordingIndicator from '../../../commonVideo/components/RecordingIndicator';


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
  
  // 🆕 מצב נראות פס הבקרה
  const [controlsVisible, setControlsVisible] = useState(true);
  const [userActivity, setUserActivity] = useState(Date.now());
  
  // 🆕 מצב תצוגה - דובר ראשי
  const [pinnedParticipant, setPinnedParticipant] = useState(null);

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

  // 🆕 לוגיקת הסתרה/הצגה של פס הבקרה
  useEffect(() => {
    if (!room) return;

    let hideTimer;

    function showControls() {
      setControlsVisible(true);
      setUserActivity(Date.now());
      
      // הסתר אחרי 3 שניות של חוסר פעילות - אבל רק אם הצ'אט סגור
      clearTimeout(hideTimer);
      if (!chatOpen && !participantsOpen) {
        hideTimer = setTimeout(() => {
          setControlsVisible(false);
        }, 3000);
      }
    }

    function handleActivity(e) {
      // 🆕 אל תגיב לפעילות בצ'אט או בפאנל משתתפים
      const isInChat = e.target.closest('.chat-sidebar');
      const isInChatInput = e.target.closest('.chat-input');
      const isInParticipants = e.target.closest('.participants-sidebar');
      
      if (isInChat || isInChatInput || isInParticipants) {
        return; // אל תעשה כלום אם בתוך הצ'אט או משתתפים
      }
      
      showControls();
    }

    // הצג בקרה בטעינה ראשונית
    showControls();

    // כשהצ'אט פתוח, תמיד הצג את הבקרה
    if (chatOpen || participantsOpen) {
      setControlsVisible(true);
    }

    // האזנה לתנועת עכבר וקליקים
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    return () => {
      clearTimeout(hideTimer);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
  }, [room, chatOpen, participantsOpen]);

  // 🆕 קביעת דובר ראשי אוטומטית
  useEffect(() => {
    if (!room || participants.length === 0) return;

    // אם יש dominant speaker, הצג אותו בגדול
    if (dominantSpeakerSid && !pinnedParticipant) {
      const speaker = participants.find(p => p.sid === dominantSpeakerSid);
      if (speaker && speaker.sid !== room.localParticipant.sid) {
        setPinnedParticipant(speaker);
      }
    }
  }, [dominantSpeakerSid, participants, room, pinnedParticipant]);

  // האזנה לשיתוף מסך
  useEffect(() => {
    if (!room) return;

    room.participants.forEach(participant => {
      participant.videoTracks.forEach(publication => {
        if (publication.track && publication.track.name === 'screen') {
          setScreenSharingParticipant(participant);
        }
      });

      participant.on('trackSubscribed', (track) => {
        if (track.kind === 'video' && track.name === 'screen') {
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

    room.localParticipant.videoTracks.forEach(publication => {
      if (publication.track && publication.track.name === 'screen') {
        setScreenSharingParticipant(room.localParticipant);
        setScreenSharing(true);
      }
    });

    room.on('participantConnected', (participant) => {
      participant.on('trackSubscribed', (track) => {
        if (track.kind === 'video' && track.name === 'screen') {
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

    return () => {};
  }, [room, participants]);

  useEffect(() => {
    if (!room) return;

    function setupLocalTrackListeners() {
      let videoEnabled = true;
      let audioEnabled = true;

      room.localParticipant.videoTracks.forEach(publication => {
        const track = publication.track;
        if (track && track.name !== 'screen') {
          track.on('enabled', () => setVideoEnabled(true));
          track.on('disabled', () => setVideoEnabled(false));
          videoEnabled = track.isEnabled;
        }
      });

      room.localParticipant.audioTracks.forEach(publication => {
        const track = publication.track;
        if (track) {
          track.on('enabled', () => setAudioEnabled(true));
          track.on('disabled', () => setAudioEnabled(false));
          audioEnabled = track.isEnabled;
        }
      });

      setVideoEnabled(videoEnabled);
      setAudioEnabled(audioEnabled);
    }

    setupLocalTrackListeners();

    return () => {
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
    setPinnedParticipant(null);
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
      setScreenSharingParticipant(room.localParticipant);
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

  // 🆕 החלפת משתתף ראשי
  function handlePinParticipant(participant) {
    setPinnedParticipant(prevPinned => 
      prevPinned?.sid === participant.sid ? null : participant
    );
  }

  // 🆕 קביעת מי להציג בגדול
  const mainParticipant = screenSharingParticipant || pinnedParticipant || 
    (participants.length === 1 ? participants[0] : 
     participants.find(p => p.sid !== room?.localParticipant?.sid) || participants[0]);

  // 🆕 משתתפים קטנים למעלה (כולם מלבד הראשי)
  const thumbnailParticipants = participants.filter(p => p.sid !== mainParticipant?.sid);

  return (
    <div className={`room-container ${chatOpen ? 'chat-open' : ''} ${controlsVisible ? 'controls-visible' : ''}`}>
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
            placeholder="שם מלא"
            disabled={isConnecting}
            onKeyDown={e => e.key === 'Enter' && !isConnecting && handleJoin()}
          />
          <button 
            onClick={handleJoin}
            disabled={isConnecting || !roomName.trim() || !identity.trim()}
          >
            {isConnecting ? 'מתחבר...' : 'הצטרף לשיחה'}
          </button>
        </div>
      ) : (
        <>
          {/* תצוגת שיתוף מסך בגדול */}
          {screenSharingParticipant && (
            <div className="screen-share-overlay">
              <ScreenShareView participant={screenSharingParticipant} />
              
              <button
                className="close-screen-share"
                onClick={() => {
                  const isLocalSharing = screenSharingParticipant?.sid === room?.localParticipant?.sid;
                  if (isLocalSharing) {
                    handleStopScreenShare();
                  } else {
                    setScreenSharingParticipant(null);
                  }
                }}
              >
                ✕
              </button>
            </div>
          )}

          <div className="video-area">
            {/* משתתף ראשי - גדול */}
            <div className="main-participant-container">
              {mainParticipant && (
                <ParticipantVideo
                  key={mainParticipant.sid}
                  participant={mainParticipant}
                  isLocal={mainParticipant.sid === room.localParticipant.sid}
                  isDominant={mainParticipant.sid === dominantSpeakerSid}
                  isMain={true}
                />
              )}
              
              <EmojiFloatContainer flyingEmojis={flyingEmojis} />
            </div>

            {/* משתתפים קטנים למעלה */}
            {thumbnailParticipants.length > 0 && (
              <div className="thumbnails-strip">
                {thumbnailParticipants.map(p => (
                  <div 
                    key={p.sid}
                    className="thumbnail-wrapper"
                    onClick={() => handlePinParticipant(p)}
                  >
                    <ParticipantVideo
                      participant={p}
                      isLocal={p.sid === room.localParticipant.sid}
                      isDominant={p.sid === dominantSpeakerSid}
                      isMain={false}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* פס בקרה */}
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
              participantsOpen={participantsOpen}
              setParticipantsOpen={setParticipantsOpen}
              roomName={roomName}
              disabled={!room}
              isRecording={isRecording}
              startRecording={handleStartRecording}
              stopRecording={handleStopRecording}
              recordedBlob={recordedBlob}
              downloadRecording={downloadRecording}
              isVisible={controlsVisible}
              showEmojiPicker={showEmojiPicker}       
              setShowEmojiPicker={setShowEmojiPicker}
            />

            {/* רשימת משתתפים */}
            {participantsOpen && (
              <div className="participants-sidebar">
                <ParticipantsList 
                  participants={participants} 
                  dominantSpeakerSid={dominantSpeakerSid} 
                />
              </div>
            )}
          </div>

          {/* צ'אט */}
          {chatOpen && (
            <div className="chat-sidebar">
              <div className="chat-header">
                <h3>צ'אט החדר</h3>
                <span>{messages.length} הודעות</span>
              </div>
              
              <div className="messages-list">
                {messages.length === 0 ? (
                  <div className="no-messages">
                    אין הודעות עדיין... התחילו לצ'אטט!
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div 
                      key={idx}
                      className={`message ${msg.isPrivate ? 'private' : ''}`}
                    >
                      <div className="message-header">
                        <div className="message-sender">
                          <b>{msg.from}</b>
                          {msg.isPrivate && (
                            <>
                              <span className="arrow">→</span>
                              <span className="recipient">{msg.recipient}</span>
                              <span className="private-badge">🔒 פרטי</span>
                            </>
                          )}
                        </div>
                        {msg.timestamp && (
                          <span className="message-time">
                            {new Date(msg.timestamp).toLocaleTimeString('he-IL', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        )}
                      </div>
                      <div className="message-text">{msg.text}</div>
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

          {/* בורר אמוג'י */}
          {showEmojiPicker && (
            <div className="emoji-picker-overlay">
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