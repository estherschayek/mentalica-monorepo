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
      if (screenTrackRef.current) {
        screenTrackRef.current.mediaStreamTrack.onended = handleStopScreenShare;
      }
    }
  }

  async function handleStopScreenShare() {
    await stopScreenShareBase();
    setScreenSharing(false);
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
            placeholder="שם שלך"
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
                    handleStopScreenShare();
                  }
                  
                  setScreenSharingParticipant(null);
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
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        padding: '12px 16px',
                        borderRadius: '15px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        animation: 'messageSlideIn 0.3s ease-out',
                        marginBottom: '8px'
                      }}
                    >
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '4px'
                      }}>
                        <b style={{ color: '#4facfe', fontSize: '13px' }}>
                          {msg.from}
                        </b>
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