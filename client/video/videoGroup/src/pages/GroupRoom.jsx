import React, { useState, useEffect } from 'react';
import { useGroupRoom } from '../hooks/useGroupRoom';
import { useChat } from '../../../commonVideo/Hook/useChat';
import { useEmoji } from '../../../commonVideo/Hook/useEmoji';
import { useGalleryRecording } from '../../../commonVideo/Hook/useGalleryRecording';
import ModeratorPanel from '../components/ModeratorPanel';
import GroupParticipantVideo from '../components/GroupParticipantVideo';
import Controls from '../../../commonVideo/components/Controls';
import LoadingSpinner from '../../../commonVideo/components/LoadingSpinner';
import ErrorMessage from '../../../commonVideo/components/ErrorMessage';
import ChatInput from '../../../commonVideo/components/ChatInput';
import EmojiFloatContainer from '../../../commonVideo/components/EmojiFloatContainer';
import EmojiPicker from 'emoji-picker-react';
import RecordingIndicator from '../../../commonVideo/components/RecordingIndicator';
import ScreenShareView from '../../../commonVideo/components/ScreenShareView';

export default function GroupRoom() {
  const [roomName, setRoomName] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  });
  const [userType, setUserType] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [screenSharingParticipant, setScreenSharingParticipant] = useState(null);
  const [moderatorPanelOpen, setModeratorPanelOpen] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [userActivity, setUserActivity] = useState(Date.now());
  const [panelPosition, setPanelPosition] = useState({ x: 25, y: 25 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const lastMessageCountRef = React.useRef(0);

  const {
    room,
    participants,
    currentSpeaker,
    timeAllocations,
    speakingTimes,
    isConnecting,
    error,
    userRole,
    moderatorSid,
    raisedHands, // ← חדש!
    dataTrackRef,
    screenTrackRef,
    joinRoom,
    startSpeaking,
    stopSpeaking,
    transferTime,
    startScreenShare: startScreenShareBase,
    stopScreenShare: stopScreenShareBase,
    toggleVideo: toggleVideoBase,
    toggleAudio: toggleAudioBase,
    leaveRoom,
    toggleRaiseHand, // ← חדש!
    setError,
    setCurrentSpeaker,
    setTimeAllocations
  } = useGroupRoom();

  const { messages, sendMessage } = useChat(room, username || fullName, dataTrackRef);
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

  // ← הוספת console.log מפורט!
  useEffect(() => {
    console.log('👁️ GroupRoom: timeAllocations עודכן!');
    console.log('📊 תוכן timeAllocations:', JSON.stringify(timeAllocations, null, 2));
    Object.entries(timeAllocations).forEach(([sid, time]) => {
      const participant = participants.find(p => p.sid === sid);
      console.log(`  ⏱️ ${participant?.identity || sid}: ${time} שניות (${(time/60).toFixed(1)} דקות)`);
    });
  }, [timeAllocations, participants]);

  // קליטת הודעות DataTrack – כולל timeAllocations
  useEffect(() => {
    if (!room || !dataTrackRef.current) return;

    function handleDataMessage(data) {
      try {
        const msg = JSON.parse(data);
        console.log('📥 GroupRoom קיבל data message:', msg.type, msg);

        if (msg.type === 'speakerChange') {
          if (userRole !== 'moderator') {
            setCurrentSpeaker(msg.speakerSid);
          }
        }

        // ← מחקתי את הטיפול ב-timeTransfer כי useGroupRoom כבר מטפל!

        // 🆕 סנכרון מלא של הקצאת זמנים מהמנחה לכל החדר
        if (msg.type === 'timeAllocations') {
          console.log('✅ GroupRoom מקבל timeAllocations:', msg.allocations);
          setTimeAllocations(msg.allocations || {});
          console.log('✅ setTimeAllocations נקרא!');
        }
      } catch (e) {
        console.error('Error parsing data message:', e);
      }
    }

    function handleTrackSubscribed(track) {
      if (track.kind === 'data') {
        console.log('📡 GroupRoom: data track subscribed');
        track.on('message', handleDataMessage);
      }
    }

    console.log('🎧 GroupRoom: מתחיל האזנה למשתתפים קיימים:', room.participants.size);
    room.participants.forEach(p => {
      console.log('  👤 מאזין ל:', p.identity);
      p.on('trackSubscribed', handleTrackSubscribed);
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          console.log('    📡 מוסיף מאזין ל-data track קיים');
          pub.track.on('message', handleDataMessage);
        }
      });
    });

    room.on('participantConnected', (participant) => {
      console.log('🆕 GroupRoom: משתתף חדש התחבר:', participant.identity);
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
  }, [room, userRole, setCurrentSpeaker, setTimeAllocations, dataTrackRef]);

  // עדכון סטטוס אודיו/וידאו לפי ה-Tracks המקומיים
  useEffect(() => {
    if (!room) return;

    function setupLocalTrackListeners() {
      let videoOn = true;
      let audioOn = true;

      room.localParticipant.videoTracks.forEach(publication => {
        const track = publication.track;
        if (track && track.name !== 'screen') {
          track.on('enabled', () => setVideoEnabled(true));
          track.on('disabled', () => setVideoEnabled(false));
          videoOn = track.isEnabled;
        }
      });

      room.localParticipant.audioTracks.forEach(publication => {
        const track = publication.track;
        if (track) {
          track.on('enabled', () => setAudioEnabled(true));
          track.on('disabled', () => setAudioEnabled(false));
          audioOn = track.isEnabled;
        }
      });

      setVideoEnabled(videoOn);
      setAudioEnabled(audioOn);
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

  // הסתרה אוטומטית של פס הבקרה
  useEffect(() => {
    if (!room) return;

    let hideTimer;

    function showControls() {
      setControlsVisible(true);
      setUserActivity(Date.now());

      clearTimeout(hideTimer);
      if (!chatOpen && !moderatorPanelOpen && !participantsOpen) {
        hideTimer = setTimeout(() => {
          setControlsVisible(false);
        }, 3000);
      }
    }

    function handleActivity(e) {
      const isInChat = e.target.closest('.chat-sidebar');
      const isInChatInput = e.target.closest('.chat-input');
      const isInModeratorPanel = e.target.closest('.moderator-panel');
      const isInParticipants = e.target.closest('.participants-sidebar');

      if (isInChat || isInChatInput || isInModeratorPanel || isInParticipants) {
        return;
      }

      showControls();
    }

    showControls();

    if (chatOpen || moderatorPanelOpen || participantsOpen) {
      setControlsVisible(true);
    }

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
  }, [room, chatOpen, moderatorPanelOpen, participantsOpen]);

  // ספירת הודעות לא נקראות
  useEffect(() => {
    if (chatOpen) {
      setUnreadMessages(0);
      lastMessageCountRef.current = messages.length;
      return;
    }

    if (messages.length > lastMessageCountRef.current) {
      const newMessages = messages.slice(lastMessageCountRef.current);
      const currentUser = username || fullName;

      const unreadCount = newMessages.filter(msg => msg.sender !== currentUser).length;

      if (unreadCount > 0) {
        setUnreadMessages(prev => prev + unreadCount);
      }

      lastMessageCountRef.current = messages.length;
    }
  }, [messages, chatOpen, username, fullName]);

  // מעקב אחרי שיתוף מסך
  useEffect(() => {
    if (!room) return;

    participants.forEach(participant => {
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
      } else {
        setUnreadMessages(0);
        lastMessageCountRef.current = 0;
      }
    } catch (e) {
      console.error('שגיאה באימות מנחה:', e);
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
    } else {
      setUnreadMessages(0);
      lastMessageCountRef.current = 0;
    }
  }

  function handleToggleVideo() {
    toggleVideoBase();
  }

  function handleToggleAudio() {
    // ← משתתף יכול להפעיל רק אם הוא הדובר הנוכחי!
    if (userRole !== 'moderator') {
      if (currentSpeaker !== room?.localParticipant?.sid) {
        console.log('❌ משתתפים יכולים להפעיל מיקרופון רק כשהם דוברים');
        setError('⚠️ רק המנחה יכול להפעיל את המיקרופון שלך');
        return;
      }
      
      // ← תיקון! אם הזמן נגמר (פחות מ-30- שניות), לא ניתן להפעיל מיקרופון!
      const myTime = timeAllocations[room?.localParticipant?.sid] || 0;
      if (myTime < -30) {
        console.log('❌ הזמן נגמר! לא ניתן להפעיל מיקרופון');
        setError('⚠️ הזמן שלך נגמר! בקש מהמנחה להעביר לך זמן נוסף');
        return;
      }
    }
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
    setScreenSharingParticipant(null);
  }

  function handleLeaveRoom() {
    leaveRoom();
    setVideoEnabled(true);
    setAudioEnabled(true);
    setScreenSharing(false);
    setChatOpen(false);
    setUserType(null);
    setUsername('');
    setPassword('');
    setFullName('');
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

  function handleEmojiClick(emoji) {
    sendEmoji(emoji);
    setShowEmojiPicker(false);
  }

  function handlePanelMouseDown(e) {
    if (
      e.target.closest('.speaker-control-btn') ||
      e.target.closest('.time-transfer-select') ||
      e.target.closest('.time-transfer-btn')
    ) {
      return;
    }

    setIsDragging(true);
    setDragOffset({
      x: e.clientX - panelPosition.x,
      y: e.clientY - panelPosition.y
    });
  }

  useEffect(() => {
    if (!isDragging) return;

    function handleMouseMove(e) {
      setPanelPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }

    function handleMouseUp() {
      setIsDragging(false);
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  function handleBackToSelection() {
    setUserType(null);
    setUsername('');
    setPassword('');
    setFullName('');
  }

  if (!room) {
    return (
      <div className="room-container">
        {error && (
          <ErrorMessage
            text={error}
            onClose={() => setError('')}
            type={error.includes('⚠️') ? 'warning' : 'error'}
            autoClose={true}
            duration={5000}
          />
        )}

        {isConnecting && <LoadingSpinner text="מתחבר לחדר קבוצתי..." />}

        <div className="join-screen">
          <h2>🎥 הצטרפות לחדר קבוצתי</h2>

          <input
            type="text"
            value={roomName}
            onChange={e => setRoomName(e.target.value)}
            placeholder="שם החדר"
            disabled={isConnecting}
            className="room-name-input"
          />

          {!userType && (
            <div className="user-type-buttons">
              <button
                onClick={() => setUserType('moderator')}
                disabled={isConnecting || !roomName.trim()}
                className="user-type-btn"
              >
                👨‍🏫 מנחה
              </button>
              <button
                onClick={() => setUserType('participant')}
                disabled={isConnecting || !roomName.trim()}
                className="user-type-btn"
              >
                👤 משתתף
              </button>
            </div>
          )}

          {userType === 'moderator' && (
            <div className="login-form-container">
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="שם משתמש"
                disabled={isConnecting}
                autoComplete="username"
              />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="סיסמא"
                disabled={isConnecting}
                autoComplete="current-password"
                onKeyDown={e => e.key === 'Enter' && !isConnecting && handleModeratorLogin()}
              />
              <button
                onClick={handleModeratorLogin}
                disabled={isConnecting || !username.trim() || !password}
                className="submit-btn"
              >
                {isConnecting ? 'מתחבר...' : 'התחבר כמנחה'}
              </button>
              <button
                onClick={handleBackToSelection}
                className="back-btn"
              >
                ← חזור
              </button>
            </div>
          )}

          {userType === 'participant' && (
            <div className="login-form-container">
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="שם מלא"
                disabled={isConnecting}
                autoComplete="name"
                onKeyDown={e => e.key === 'Enter' && !isConnecting && handleParticipantJoin()}
              />
              <button
                onClick={handleParticipantJoin}
                disabled={isConnecting || !fullName.trim()}
                className="submit-btn"
              >
                {isConnecting ? 'מתחבר...' : 'הצטרף כמשתתף'}
              </button>
              <button
                onClick={handleBackToSelection}
                className="back-btn"
              >
                ← חזור
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`room-container ${chatOpen ? 'chat-open' : ''} ${controlsVisible ? 'controls-visible' : ''}`}>
      {error && (
        <ErrorMessage
          text={error}
          onClose={() => setError('')}
          type={error.includes('⚠️') ? 'warning' : 'error'}
          autoClose={true}
          duration={5000}
        />
      )}

      {isConnecting && <LoadingSpinner text="מתחבר לחדר קבוצתי..." />}

      {isRecording && (
        <RecordingIndicator
          recordingTime={recordingTime}
          formatTime={formatTime}
        />
      )}

      {userRole === 'moderator' && (
        <>
          <button
            className="moderator-toggle-mobile"
            onClick={() => setModeratorPanelOpen(!moderatorPanelOpen)}
          >
            {moderatorPanelOpen ? '🔽 סגור ניהול' : '⭐ פתח ניהול'}
          </button>

          <div
            className={`moderator-panel ${!moderatorPanelOpen ? 'hidden' : ''}`}
            style={{
              left: `${panelPosition.x}px`,
              top: `${panelPosition.y}px`
            }}
            onMouseDown={handlePanelMouseDown}
          >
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

      <div className={`video-area ${userRole === 'moderator' ? 'with-moderator-panel' : ''}`}>
        <EmojiFloatContainer flyingEmojis={flyingEmojis} />

        <div
          className="participants-grid"
          data-participants={participants.length}
        >
          {participants.map(p => {
            const isSpeaking = currentSpeaker === p.sid;
            const isModerator = p.sid === moderatorSid;
            const isHandRaised = raisedHands[p.sid] || false; // ← חדש!

            return (
              <GroupParticipantVideo
                key={p.sid}
                participant={p}
                isLocal={p === room.localParticipant}
                isSpeaking={isSpeaking}
                isModerator={isModerator}
                isHandRaised={isHandRaised} // ← חדש!
                speakingTime={speakingTimes[p.sid] || 0}
                remainingTime={timeAllocations[p.sid] || 0}
              />
            );
          })}
        </div>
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
        userRole={userRole}
        moderatorPanelOpen={moderatorPanelOpen}
        setModeratorPanelOpen={setModeratorPanelOpen}
        unreadMessages={unreadMessages}
        toggleRaiseHand={toggleRaiseHand} // ← חדש!
        isHandRaised={raisedHands[room?.localParticipant?.sid]} // ← חדש!
      />

      {participantsOpen && (
        <div className="participants-sidebar">
          <div className="chat-header">
            <h3>משתתפים ({participants.length})</h3>
          </div>
          <ul className="speakers-list">
            {participants.map(p => (
              <li
                key={p.sid}
                className={`speaker-item ${currentSpeaker === p.sid ? 'speaking' : ''}`}
              >
                <div className="speaker-info">
                  <span className="speaker-name">
                    {p.identity}
                    {currentSpeaker === p.sid && ' 🎤'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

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