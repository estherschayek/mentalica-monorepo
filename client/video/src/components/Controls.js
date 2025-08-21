import React from 'react';

export default function Controls({
  toggleVideo,
  toggleAudio,
  startScreenShare,
  stopScreenShare,
  leaveRoom,
  copyInviteLink,
  videoEnabled,
  audioEnabled,
  screenSharing,
  chatOpen,
  setChatOpen,
  setShowEmojiPicker,
  participantsOpen,
  setParticipantsOpen
}) {
  return (
    <div className="controls">
     <button onClick={toggleVideo}>
  {videoEnabled ? 'כבה מצלמה' : 'הפעל מצלמה'}{' '}
  {videoEnabled ? '📹' : '❌📹'}
</button>

      <button onClick={toggleAudio}>
  {audioEnabled ? 'השתק' : 'בטל השתקה'}{' '}
  {audioEnabled ? '🎤' : '❌🎤'}
</button>

      {!screenSharing && <button onClick={startScreenShare}>התחל שיתוף מסך</button>}
      {screenSharing && <button onClick={stopScreenShare}>הפסק שיתוף מסך</button>}

      <button onClick={() => setShowEmojiPicker(prev => !prev)}>😊</button>
      <button onClick={copyInviteLink}>העתק קישור הזמנה</button>
      <button onClick={leaveRoom}>עזוב חדר</button>

      <button onClick={() => setChatOpen(!chatOpen)}>
        {chatOpen ? "סגור צ'אט" : "פתח צ'אט"}
      </button>

      <button onClick={() => setParticipantsOpen(prev => !prev)}>
        {participantsOpen ? "סגור משתתפים" : "משתתפים"}
      </button>
    </div>
  );
}
