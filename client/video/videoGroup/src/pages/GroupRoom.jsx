import React, { useState, useEffect } from 'react';
import { useGroupRoom } from '../hooks/useGroupRoom';
import { useChat } from '../../../commonVideo/Hook/useChat';
import { useEmoji } from '../../../commonVideo/Hook/useEmoji';
import ModeratorPanel from '../components/ModeratorPanel';
import GroupParticipantVideo from '../components/GroupParticipantVideo';
import Controls from '../../../commonVideo/components/Controls';
import LoadingSpinner from '../../../commonVideo/components/LoadingSpinner';
import ErrorMessage from '../../../commonVideo/components/ErrorMessage';
import ChatInput from '../../../commonVideo/components/ChatInput';
import EmojiFloatContainer from '../../../commonVideo/components/EmojiFloatContainer';
import EmojiPicker from 'emoji-picker-react';

export default function GroupRoom() {
  // States
  const [roomName, setRoomName] = useState('');
  const [userType, setUserType] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [moderatorPanelOpen, setModeratorPanelOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Hooks
  const {
    room,
    participants,
    currentSpeaker,
    timeAllocations,
    speakingTimes,
    isConnecting,
    error,
    userRole,
    dataTrackRef,
    joinRoom,
    startSpeaking,
    stopSpeaking,
    transferTime,
    startScreenShare: startScreenShareBase,
    stopScreenShare: stopScreenShareBase,
    toggleVideo: toggleVideoBase,
    toggleAudio: toggleAudioBase,
    leaveRoom,
    setError,
    setCurrentSpeaker,
    setTimeAllocations
  } = useGroupRoom();

  const { messages, sendMessage } = useChat(room, username || fullName, dataTrackRef);
  const { flyingEmojis, sendEmoji } = useEmoji(room, dataTrackRef);

  // סנכרון הודעות speaker ו-time transfer
  useEffect(() => {
    if (!room || !dataTrackRef.current) return;

    function handleDataMessage(data) {
      try {
        const msg = JSON.parse(data);
        
        if (msg.type === 'speakerChange') {
          if (userRole !== 'moderator') {
            setCurrentSpeaker(msg.speakerSid);
          }
        }
        
        if (msg.type === 'timeTransfer') {
          if (userRole !== 'moderator') {
            setTimeAllocations(prev => ({
              ...prev,
              [msg.fromSid]: Math.max(0, (prev[msg.fromSid] || 0) - msg.amount),
              [msg.toSid]: (prev[msg.toSid] || 0) + msg.amount
            }));
          }
        }
      } catch (e) {
        console.error('Error parsing data message:', e);
      }
    }

    function handleTrackSubscribed(track) {
      if (track.kind === 'data') {
        track.on('message', handleDataMessage);
      }
    }

    room.participants.forEach(p => {
      p.on('trackSubscribed', handleTrackSubscribed);
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          pub.track.on('message', handleDataMessage);
        }
      });
    });

    room.on('participantConnected', (participant) => {
      participant.on('trackSubscribed', handleTrackSubscribed);
    });

    return () => {
      room.participants.forEach(p => {
        p.off('trackSubscribed', handleTrackSubscribed);
        p.dataTracks.forEach(pub => {
          if (pub.track) {
            pub.track.off('message', handleDataMessage);
          }
        });
      });
    };
  }, [room, userRole, setCurrentSpeaker, setTimeAllocations]);

  // עדכון מצב tracks מקומי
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

  async function handleModeratorLogin() {
    if (!username || !password) {
      setError('נא למלא שם משתמש וסיסמא');
      return;
    }

    try {
      const res = await fetch('/api/moderator/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, roomName })
      });
      
      const data = await res.json();
      
      if (!data.authorized) {
        setError('❌ מנחה לא מורשה');
        return;
      }
      
      const success = await joinRoom(roomName, username, 'moderator');
      if (!success) {
        setError('לא ניתן להצטרף לחדר');
      }
    } catch (e) {
      setError('❌ שגיאת חיבור לשרת');
    }
  }

  async function handleParticipantJoin() {
    if (!fullName.trim()) {
      setError('נא להזין שם מלא');
      return;
    }

    const success = await joinRoom(roomName, fullName, 'participant');
    if (!success) {
      setError('לא ניתן להצטרף לחדר');
    }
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
    }
  }

  async function handleStopScreenShare() {
    await stopScreenShareBase();
    setScreenSharing(false);
  }

  function handleLeaveRoom() {
    leaveRoom();
    setVideoEnabled(true);
    setAudioEnabled(true);
    setScreenSharing(false);
    setChatOpen(false);
  }

  function handleEmojiClick(emoji) {
    sendEmoji(emoji);
    setShowEmojiPicker(false);
  }

  // מסך כניסה
  if (!room) {
    return (
      <>
        <ErrorMessage text={error} onClose={() => setError('')} />
        {isConnecting && <LoadingSpinner text="מתחבר לחדר קבוצתי..." />}
        
        <div className="join-screen">
          <h2>🎥 הצטרפות לחדר קבוצתי</h2>
          
          <input 
            value={roomName} 
            onChange={e => setRoomName(e.target.value)}
            placeholder="שם החדר"
            disabled={isConnecting}
          />

          {!userType && (
            <div className="user-type-buttons">
              <button 
                onClick={() => setUserType('moderator')}
                className="user-type-btn"
                disabled={isConnecting}
              >
                מנחה
              </button>
              <button 
                onClick={() => setUserType('participant')}
                className="user-type-btn"
                disabled={isConnecting}
              >
                משתתף
              </button>
            </div>
          )}

          {userType === 'moderator' && (
            <>
              <input 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                placeholder="שם משתמש"
                disabled={isConnecting}
              />
              <input 
                type="password"
                value={password} 
                onChange={e => setPassword(e.target.value)}
                placeholder="סיסמא"
                disabled={isConnecting}
                onKeyDown={e => e.key === 'Enter' && !isConnecting && handleModeratorLogin()}
              />
              <button 
                onClick={handleModeratorLogin}
                disabled={isConnecting}
              >
                {isConnecting ? 'מתחבר...' : 'התחבר כמנחה'}
              </button>
              <button 
                onClick={() => setUserType(null)}
                className="back-btn"
              >
                חזור
              </button>
            </>
          )}

          {userType === 'participant' && (
            <>
              <input 
                value={fullName} 
                onChange={e => setFullName(e.target.value)}
                placeholder="שם מלא"
                disabled={isConnecting}
                onKeyDown={e => e.key === 'Enter' && !isConnecting && handleParticipantJoin()}
              />
              <button 
                onClick={handleParticipantJoin}
                disabled={isConnecting}
              >
                {isConnecting ? 'מתחבר...' : 'הצטרף כמשתתף'}
              </button>
              <button 
                onClick={() => setUserType(null)}
                className="back-btn"
              >
                חזור
              </button>
            </>
          )}
        </div>
      </>
    );
  }

  // מסך החדר
  return (
    <div className="room-container">
      <ErrorMessage text={error} onClose={() => setError('')} />

      {/* פאנל מנחה */}
      {userRole === 'moderator' && (
        <>
          <button 
            className="moderator-toggle-mobile"
            onClick={() => setModeratorPanelOpen(!moderatorPanelOpen)}
          >
            {moderatorPanelOpen ? '🔽 סגור ניהול' : '⭐ פתח ניהול'}
          </button>
          
          <div className={`moderator-panel ${moderatorPanelOpen ? 'open' : ''}`}>
            <ModeratorPanel
              participants={participants}
              currentSpeaker={currentSpeaker}
              timeAllocations={timeAllocations}
              speakingTimes={speakingTimes}
              onStartSpeaking={startSpeaking}
              onStopSpeaking={stopSpeaking}
              onTransferTime={transferTime}
            />
          </div>
        </>
      )}

      {/* תצוגת משתתפים */}
      <div className={`video-area ${userRole === 'moderator' ? 'with-moderator-panel' : ''}`}>
        {/* אימוג'י מרחף */}
        <EmojiFloatContainer flyingEmojis={flyingEmojis} />
        
        <div 
          className="participants-grid"
          data-participants={participants.length}
        >
          {participants.map(p => {
            const isSpeaking = currentSpeaker === p.sid;
            const isModerator = userRole === 'moderator' && p === room.localParticipant;
            
            return (
              <GroupParticipantVideo
                key={p.sid}
                participant={p}
                isLocal={p === room.localParticipant}
                isSpeaking={isSpeaking}
                isModerator={isModerator}
                speakingTime={speakingTimes[p.sid] || 0}
                remainingTime={timeAllocations[p.sid] || 0}
              />
            );
          })}
        </div>
      </div>

      {/* בקרות */}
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
        roomName={roomName}
        disabled={!room}
        isRecording={false}
        startRecording={() => {}}
        stopRecording={() => {}}
        recordedBlob={null}
        downloadRecording={() => {}}
        isVisible={true}
        showEmojiPicker={showEmojiPicker}
        setShowEmojiPicker={setShowEmojiPicker}
      />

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
                אין הודעות עדיין...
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
            myIdentity={username || fullName}
          />
        </div>
      )}

      {/* בורר אימוג'י */}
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
    </div>
  );
}