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
  setShowEmojiPicker,
  participantsOpen,
  setParticipantsOpen,
  roomName,
  disabled = false,
  isRecording,
  startRecording,
  stopRecording,
  recordedBlob,
  downloadRecording
}) {

  function handleCopyInvite() {
    const url = createInviteLink(roomName);
    if (url) {
      const success = copyToClipboard(url);
      if (success) {
        // יכולנה להוסיף כאן הודעת הצלחה
        alert('קישור הועתק!');
      } else {
        alert('לא ניתן להעתיק קישור');
      }
    }
  }

 async function handleScreenShare() {
  console.log('🖱️ לחצת על כפתור שיתוף מסך');
  console.log('📊 screenSharing state:', screenSharing);
  
  if (screenSharing) {
    console.log('🛑 מנסה להפסיק שיתוף מסך...');
    await stopScreenShare();
    console.log('✅ הפסקת שיתוף מסך הושלמה');
  } else {
    console.log('▶️ מנסה להתחיל שיתוף מסך...');
    await startScreenShare();
    console.log('✅ התחלת שיתוף מסך הושלמה');
  }
}
  return (
    <div className="controls">
      <button 
        onClick={toggleVideo}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        {videoEnabled ? 'כבה מצלמה' : 'הפעל מצלמה'} {videoEnabled ? '📹' : '❌📹'}
      </button>

      <button 
        onClick={toggleAudio}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        {audioEnabled ? 'השתק' : 'בטל השתקה'} {audioEnabled ? '🎤' : '❌🎤'}
      </button>

      <button 
        onClick={handleScreenShare}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        {screenSharing ? 'הפסק שיתוף מסך' : 'התחל שיתוף מסך'}
      </button>

      <button 
        onClick={() => setShowEmojiPicker(prev => !prev)}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        😊
      </button>

      <button 
        onClick={handleCopyInvite}
        disabled={!roomName}
        style={{ opacity: !roomName ? 0.5 : 1 }}
      >
        העתק קישור הזמנה
      </button>
    {!isRecording ? (
  <button 
    onClick={startRecording}
    disabled={disabled}
    style={{ 
      opacity: disabled ? 0.5 : 1
    }}
  >
    🔴 התחל הקלטה
  </button>
) : (
  <button 
    onClick={stopRecording}
    style={{ 
      background: 'linear-gradient(135deg, #666 0%, #444 100%)'
    }}
  >
    ⏹️ עצור הקלטה
  </button>
)}

{recordedBlob && !isRecording && (
  <button 
    onClick={downloadRecording}
    style={{ 
      background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }}
  >
    💾 הורד הקלטה
  </button>
)}

      <button 
        onClick={() => setChatOpen(!chatOpen)}
        style={{
          background: chatOpen ? 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' : 'rgba(255, 255, 255, 0.15)'
        }}
      >
        {chatOpen ? "סגור צ'אט" : "פתח צ'אט"}
      </button>

      <button 
        onClick={() => setParticipantsOpen(prev => !prev)}
        style={{
          background: participantsOpen ? 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' : 'rgba(255, 255, 255, 0.15)'
        }}
      >
        {participantsOpen ? "סגור משתתפים" : "משתתפים"}
      </button>

      <button 
        onClick={leaveRoom}
        style={{
          background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
          marginLeft: '10px'
        }}
      >
        עזוב חדר
      </button>
    </div>
  );
}