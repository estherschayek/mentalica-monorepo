import React, { useState } from 'react';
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

export default function JoinRoom() {
  const [roomName, setRoomName] = useState('');
  const [identity, setIdentity] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);

  // שימוש בהוקים המותאמים אישית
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

  // פונקציות עטיפה לעדכון המצב המקומי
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
    const newState = toggleVideoBase();
    setVideoEnabled(newState);
  }

  function handleToggleAudio() {
    const newState = toggleAudioBase();
    setAudioEnabled(newState);
  }

  async function handleStartScreenShare() {
    const success = await startScreenShareBase();
    if (success) {
      setScreenSharing(true);
      // הוספת מאזין לעצירה אוטומטית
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
      
      {/* הודעת שגיאה */}
      <ErrorMessage 
        text={error} 
        onClose={() => setError('')} 
      />
      
      {/* ספינר טעינה */}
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
            placeholder="השם שלך"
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