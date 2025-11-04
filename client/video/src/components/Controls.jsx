import React from 'react';
import { copyToClipboard, createInviteLink } from '../utils/chatUtils';

export default function Controls({
  toggleVideo,
  toggleAudio,
  startScreenShare,
  stopScreenShare,
  leaveRoom,
  videoEnabled,
  audioEnabled,
  screenSharing,
  chatOpen,
  setChatOpen,
  participantsOpen,
  setParticipantsOpen,
  roomName,
  disabled = false,
  isRecording,
  startRecording,
  stopRecording,
  recordedBlob,
  downloadRecording,
  isVisible // 🆕 prop לשליטה בנראות
}) {

  function handleCopyInvite() {
    const url = createInviteLink(roomName);
    if (url) {
      const success = copyToClipboard(url);
      if (success) {
        alert('קישור הועתק!');
      } else {
        alert('לא ניתן להעתיק קישור');
      }
    }
  }

  async function handleScreenShare() {
    if (screenSharing) {
      await stopScreenShare();
    } else {
      await startScreenShare();
    }
  }

  return (
    <div className={`controls-bar ${isVisible ? 'visible' : 'hidden'}`}>
      <div className="controls-container">
        
        {/* כפתור מיקרופון */}
        <button 
          className={`control-btn ${!audioEnabled ? 'off' : ''}`}
          onClick={toggleAudio}
          disabled={disabled}
          title={audioEnabled ? 'השתק מיקרופון' : 'בטל השתקה'}
        >
          <span className="control-icon">
            {audioEnabled ? '🎤' : '🔇'}
          </span>
          <span className="control-label">מיקרופון</span>
        </button>

        {/* כפתור מצלמה */}
        <button 
          className={`control-btn ${!videoEnabled ? 'off' : ''}`}
          onClick={toggleVideo}
          disabled={disabled}
          title={videoEnabled ? 'כבה מצלמה' : 'הפעל מצלמה'}
        >
          <span className="control-icon">
            {videoEnabled ? '📹' : '🚫'}
          </span>
          <span className="control-label">מצלמה</span>
        </button>

        {/* כפתור שיתוף מסך */}
        <button 
          className={`control-btn ${screenSharing ? 'active' : ''}`}
          onClick={handleScreenShare}
          disabled={disabled}
          title={screenSharing ? 'הפסק שיתוף' : 'שתף מסך'}
        >
          <span className="control-icon">🖥️</span>
          <span className="control-label">שיתוף מסך</span>
        </button>

        {/* כפתור הקלטה */}
        {!isRecording ? (
          <button 
            className="control-btn"
            onClick={startRecording}
            disabled={disabled}
            title="התחל הקלטה"
          >
            <span className="control-icon">⏺️</span>
            <span className="control-label">הקלטה</span>
          </button>
        ) : (
          <button 
            className="control-btn recording"
            onClick={stopRecording}
            title="עצור הקלטה"
          >
            <span className="control-icon recording-pulse">⏹️</span>
            <span className="control-label">עצור</span>
          </button>
        )}

        {/* כפתור הורדת הקלטה */}
        {recordedBlob && !isRecording && (
          <button 
            className="control-btn download"
            onClick={downloadRecording}
            title="הורד הקלטה"
          >
            <span className="control-icon">💾</span>
            <span className="control-label">הורד</span>
          </button>
        )}

        {/* כפתור משתתפים */}
        <button 
          className={`control-btn ${participantsOpen ? 'active' : ''}`}
          onClick={() => setParticipantsOpen(prev => !prev)}
          title="משתתפים"
        >
          <span className="control-icon">👥</span>
          <span className="control-label">משתתפים</span>
        </button>

        {/* כפתור צ'אט */}
        <button 
          className={`control-btn ${chatOpen ? 'active' : ''}`}
          onClick={() => setChatOpen(!chatOpen)}
          title="צ'אט"
        >
          <span className="control-icon">💬</span>
          <span className="control-label">צ'אט</span>
        </button>

        {/* כפתור העתקת קישור */}
        <button 
          className="control-btn"
          onClick={handleCopyInvite}
          disabled={!roomName}
          title="העתק קישור הזמנה"
        >
          <span className="control-icon">🔗</span>
          <span className="control-label">קישור</span>
        </button>

        {/* כפתור עזיבה */}
        <button 
          className="control-btn leave"
          onClick={leaveRoom}
          title="עזוב שיחה"
        >
          <span className="control-icon">📞</span>
          <span className="control-label">עזוב</span>
        </button>

      </div>
    </div>
  );
}