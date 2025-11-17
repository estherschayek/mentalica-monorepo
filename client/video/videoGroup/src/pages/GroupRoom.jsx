import React, { useState, useEffect } from 'react';
import { useGroupRoom } from '../hooks/useGroupRoom';
import { useTimeManager } from '../hooks/useTimeManager';
import { useChat } from '../../../commonVideo/hooks/useChat';
import ParticipantGrid from '../components/ParticipantGrid';
import ModeratorPanel from '../components/ModeratorPanel';
import Controls from '../../../videoOneOne/src/components/Controls';
import ChatInput from '../../../commonVideo/components/ChatInput';
import ErrorMessage from '../../../commonVideo/components/ErrorMessage';
import LoadingSpinner from '../../../commonVideo/components/LoadingSpinner';
import '../styles.css';
import '../../../videoOneOne/src/styles.css'; // עבור Controls

export default function GroupRoom() {
  const [roomName, setRoomName] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  });
  const [identity, setIdentity] = useState('');
  const [role, setRole] = useState('participant'); // 'moderator' or 'participant'
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [notification, setNotification] = useState(null); // הודעות הצטרפות/עזיבה

  const {
    room,
    participants,
    dominantSpeakerSid,
    isConnecting,
    error,
    myRole,
    dataTrackRef,
    joinRoom,
    leaveRoom,
    toggleVideo: toggleVideoBase,
    toggleAudio: toggleAudioBase,
    setError
  } = useGroupRoom();

  const {
    participantTimes,
    currentSpeaker,
    initializeParticipants,
    startSpeaking,
    stopSpeaking,
    transferTime,
    formatTime,
    getRemainingTime
  } = useTimeManager(60, myRole === 'moderator'); // 60 דקות כברירת מחדל

  const { messages, sendMessage } = useChat(room, identity, dataTrackRef);

  // אתחול זמנים כשמשתתפים משתנים
  useEffect(() => {
    if (participants.length > 0 && Object.keys(participantTimes).length === 0) {
      initializeParticipants(participants);
    }
  }, [participants, participantTimes, initializeParticipants]);

  // האזנה להודעות הצטרפות/עזיבה
  useEffect(() => {
    if (!room || !dataTrackRef.current) return;

    function handleParticipantNotification(data) {
      try {
        const msg = JSON.parse(data);
        
        if (msg.type === 'participant-joined') {
          setNotification({
            text: `${msg.identity} הצטרף/ה לשיחה 🎉`,
            type: 'joined'
          });
          setTimeout(() => setNotification(null), 3000);
        }
        
        if (msg.type === 'participant-left') {
          setNotification({
            text: `${msg.identity} עזב/ה את השיחה 👋`,
            type: 'left'
          });
          setTimeout(() => setNotification(null), 3000);
        }
      } catch (e) {
        console.error('הודעה לא תקינה:', e);
      }
    }

    // האזנה לכל המשתתפים
    room.participants.forEach(p => {
      p.dataTracks.forEach(pub => {
        if (pub.track) {
          pub.track.on('message', handleParticipantNotification);
        }
      });
    });

    return () => {
      room.participants.forEach(p => {
        p.dataTracks.forEach(pub => {
          if (pub.track) {
            pub.track.off('message', handleParticipantNotification);
          }
        });
      });
    };
  }, [room, dataTrackRef]);

  // מעקב אחרי מצב אודיו/וידאו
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
    const success = await joinRoom(roomName, identity, role);
    return success;
  }

  function handleLeaveRoom() {
    leaveRoom();
    setVideoEnabled(true);
    setAudioEnabled(true);
    setChatOpen(false);
  }

  function handleToggleVideo() {
    toggleVideoBase();
  }

  function handleToggleAudio() {
    toggleAudioBase();
  }

  return (
    <div className={`group-room-container ${chatOpen ? 'chat-open' : ''}`}>
      <ErrorMessage 
        text={error} 
        onClose={() => setError('')}
        type={error.includes('⚠️') ? 'warning' : 'error'}  
        autoClose={true}      
        duration={5000}       
      />

      {isConnecting && <LoadingSpinner text="מצטרף לשיחה קבוצתית..." />}
      
      {/* הודעות הצטרפות/עזיבה */}
      {notification && (
        <div className={`participant-notification ${notification.type}`}>
          {notification.text}
        </div>
      )}

      {!room ? (
        <div className="join-screen">
          <h2>👥 הצטרפות לשיחה קבוצתית</h2>
          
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

          {/* בחירת תפקיד */}
          <div className="role-selector">
            <label className={`role-option participant ${role === 'participant' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="participant"
                checked={role === 'participant'}
                onChange={e => setRole(e.target.value)}
                disabled={isConnecting}
              />
              <span>👤 משתתף/ת</span>
            </label>

            <label className={`role-option moderator ${role === 'moderator' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="moderator"
                checked={role === 'moderator'}
                onChange={e => setRole(e.target.value)}
                disabled={isConnecting}
              />
              <span>👑 מנחה</span>
            </label>
          </div>
          
          <button 
            onClick={handleJoin}
            disabled={isConnecting || !roomName.trim() || !identity.trim()}
          >
            {isConnecting ? 'מצטרף...' : 'הצטרף לשיחה'}
          </button>

          <p className="role-description">
            {role === 'moderator' ? 
              '👑 כמנחה תוכל/י לנהל את זמן הדיבור של המשתתפים' :
              '👤 כמשתתף/ת תקבל/י זמן דיבור מוקצב'}
          </p>
        </div>
      ) : (
        <>
          <div className="group-room-main">
            {/* Grid של משתתפים */}
            <ParticipantGrid
              participants={participants}
              participantTimes={participantTimes}
              dominantSpeakerSid={dominantSpeakerSid}
              formatTime={formatTime}
              localParticipantSid={room.localParticipant.sid}
            />

            {/* פאנל מנחה - רק למנחה */}
            {myRole === 'moderator' && (
              <ModeratorPanel
                participants={participants}
                participantTimes={participantTimes}
                currentSpeaker={currentSpeaker}
                startSpeaking={startSpeaking}
                stopSpeaking={stopSpeaking}
                transferTime={transferTime}
                formatTime={formatTime}
              />
            )}

            {/* פס בקרה */}
            <Controls
              toggleVideo={handleToggleVideo}
              toggleAudio={handleToggleAudio}
              startScreenShare={() => {}} // לא רלוונטי לשיחות קבוצתיות כרגע
              stopScreenShare={() => {}}
              leaveRoom={handleLeaveRoom}
              videoEnabled={videoEnabled}
              audioEnabled={audioEnabled}
              screenSharing={false}
              chatOpen={chatOpen}
              setChatOpen={setChatOpen}
              participantsOpen={false}
              setParticipantsOpen={() => {}}
              roomName={roomName}
              disabled={!room}
              isRecording={false}
              startRecording={() => {}}
              stopRecording={() => {}}
              recordedBlob={null}
              downloadRecording={() => {}}
              isVisible={true}
            />
          </div>

          {/* צ'אט */}
          {chatOpen && (
            <div className="chat-sidebar">
              <div className="chat-header">
                <h3>צ'אט קבוצתי</h3>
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
        </>
      )}
    </div>
  );
}