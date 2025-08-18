import React from 'react';

// קומפוננטת Controls – מציגה כפתורי שליטה בשיחה (מצלמה, מיקרופון, שיתוף מסך, אמוג'י, צ'אט ועוד)
export default function Controls({
  toggleVideo,
  toggleAudio,
  startScreenShare,
  stopScreenShare,
  sendEmoji,
  leaveRoom,
  copyInviteLink,
  videoEnabled,
  audioEnabled,
  screenSharing,
  chatOpen,
  setChatOpen
}) {
  return (
    <div
      className="controls"
      // סגנון כללי של שורת הכפתורים
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 10,
        flexWrap: 'wrap',
        marginTop: 10
      }}
    >
      {/* שליטה במצלמה ובמיקרופון */}
      <button onClick={toggleVideo}>
        {videoEnabled ? 'כבה מצלמה' : 'הפעל מצלמה'}
      </button>
      <button onClick={toggleAudio}>
        {audioEnabled ? 'השתק' : 'בטל השתקה'}
      </button>

      {/* כפתורי שיתוף מסך – התחלה / הפסקה */}
      {!screenSharing && <button onClick={startScreenShare}>התחל שיתוף מסך</button>}
      {screenSharing && <button onClick={stopScreenShare}>הפסק שיתוף מסך</button>}

      {/* כפתורי אמוג'י לשליחה מהירה */}
      <button onClick={() => sendEmoji('👍')}>👍</button>
      <button onClick={() => sendEmoji('👏')}>👏</button>
      <button onClick={() => sendEmoji('❤️')}>❤️</button>

      {/* קישור הזמנה ועזיבת החדר */}
      <button onClick={copyInviteLink}>העתק קישור הזמנה</button>
      <button onClick={leaveRoom}>עזוב חדר</button>

      {/* פתיחה / סגירה של חלון הצ'אט */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        style={{
          backgroundColor: '#4cafef',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          padding: '10px 20px',
          cursor: 'pointer'
        }}
      >
        {chatOpen ? 'סגור צ\'אט' : 'פתח צ\'אט'}
      </button>
    </div>
  );
}
