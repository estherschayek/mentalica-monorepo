/**
 * @author חדוי אלבז
 */
import React from 'react';
import { copyToClipboard, createInviteLink } from '../utils/chatUtils';

export default function Controls({
  toggleVideo,
  toggleAudio,
  startScreenShare,
 toggleRaiseHand, // ← חדש!
  isHandRaised ,// ← חדש!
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
  isVisible,
  showEmojiPicker,
  setShowEmojiPicker,
  userRole,
  moderatorPanelOpen,
  setModeratorPanelOpen,
  unreadMessages = 0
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

  // 🎨 אייקונים מודרניים ב-SVG
  const MicIcon = ({ enabled }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {enabled ? (
        <>
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
          <line x1="12" y1="19" x2="12" y2="23"/>
          <line x1="8" y1="23" x2="16" y2="23"/>
        </>
      ) : (
        <>
          <line x1="1" y1="1" x2="23" y2="23"/>
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
          <line x1="12" y1="19" x2="12" y2="23"/>
          <line x1="8" y1="23" x2="16" y2="23"/>
        </>
      )}
    </svg>
  );

  const VideoIcon = ({ enabled }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {enabled ? (
        <>
          <polygon points="23 7 16 12 23 17 23 7"/>
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
        </>
      ) : (
        <>
          <line x1="1" y1="1" x2="23" y2="23"/>
          <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"/>
        </>
      )}
    </svg>
  );

  const ScreenShareIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  );

  const RecordIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="10"/>
    </svg>
  );

  const StopIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2"/>
    </svg>
  );

  const DownloadIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );

  const ParticipantsIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );

  const ChatIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  );

  const LinkIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  );

  const PhoneIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );

  const ModeratorIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z"/>
      <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
    </svg>
  );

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
            <MicIcon enabled={audioEnabled} />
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
            <VideoIcon enabled={videoEnabled} />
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
          <span className="control-icon">
            <ScreenShareIcon />
          </span>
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
            <span className="control-icon">
              <RecordIcon />
            </span>
            <span className="control-label">הקלטה</span>
          </button>
        ) : (
          <button 
            className="control-btn recording"
            onClick={stopRecording}
            title="עצור הקלטה"
          >
            <span className="control-icon recording-pulse">
              <StopIcon />
            </span>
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
            <span className="control-icon">
              <DownloadIcon />
            </span>
            <span className="control-label">הורד</span>
          </button>
        )}

        {/* כפתור משתתפים */}
        <button 
          className={`control-btn ${participantsOpen ? 'active' : ''}`}
          onClick={() => setParticipantsOpen(prev => !prev)}
          title="משתתפים"
        >
          <span className="control-icon">
            <ParticipantsIcon />
          </span>
          <span className="control-label">משתתפים</span>
        </button>

        {/* כפתור צ'אט */}
        <button 
          className={`control-btn ${chatOpen ? 'active' : ''}`}
          onClick={() => setChatOpen(!chatOpen)}
          title="צ'אט"
        >
          <span className="control-icon">
            <ChatIcon />
            {unreadMessages > 0 && !chatOpen && (
              <span className="notification-badge">{unreadMessages}</span>
            )}
          </span>
          <span className="control-label">צ'אט</span>
        </button>
       {/* כפתור הצבעה - רק לוידאו קבוצתי */}
{toggleRaiseHand && (
  <button
    onClick={toggleRaiseHand}
    className={`control-btn raise-hand-btn ${isHandRaised ? 'hand-raised' : ''}`}
    title={isHandRaised ? 'הורד יד' : 'הצבע'}
    disabled={disabled}
  >
    <span className="control-icon">
      <span className="hand-emoji">🙋</span>
    </span>
    <span className="control-label">
      {isHandRaised ? 'הורד יד' : 'הצבע'}
    </span>
  </button>
)}



        {/* כפתור אימוג'י */}
        <button 
          className={`control-btn ${showEmojiPicker ? 'active' : ''}`}
          onClick={() => setShowEmojiPicker(prev => !prev)}
          title="אימוג'י"
        >
          <span className="control-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
              <line x1="9" y1="9" x2="9.01" y2="9"/>
              <line x1="15" y1="9" x2="15.01" y2="9"/>
            </svg>
          </span>
          <span className="control-label">אימוג'י</span>
        </button>

        {/* כפתור פאנל מנחה - רק למנחה! */}
        {userRole === 'moderator' && setModeratorPanelOpen && (
          <button 
            className={`control-btn ${moderatorPanelOpen ? 'active' : ''}`}
            onClick={() => setModeratorPanelOpen(prev => !prev)}
            title={moderatorPanelOpen ? 'הסתר פאנל ניהול' : 'הצג פאנל ניהול'}
          >
            <span className="control-icon">
              <ModeratorIcon />
            </span>
            <span className="control-label">ניהול</span>
          </button>
        )}

        {/* כפתור העתקת קישור */}
        <button 
          className="control-btn"
          onClick={handleCopyInvite}
          disabled={!roomName}
          title="העתק קישור הזמנה"
        >
          <span className="control-icon">
            <LinkIcon />
          </span>
          <span className="control-label">קישור</span>
        </button>

        {/* כפתור עזיבה */}
        <button 
          className="control-btn leave"
          onClick={leaveRoom}
          title="עזוב שיחה"
        >
          <span className="control-icon">
            <PhoneIcon />
          </span>
          <span className="control-label">עזוב</span>
        </button>

      </div>
    </div>
  );
}