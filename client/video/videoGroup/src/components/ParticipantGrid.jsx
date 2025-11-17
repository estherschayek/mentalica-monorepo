import React, { useState } from 'react';
import '../styles.css';

export default function ModeratorPanel({ 
  participants = [],
  participantTimes = {},
  currentSpeaker,
  startSpeaking,
  stopSpeaking,
  transferTime,
  formatTime
}) {
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [transferMinutes, setTransferMinutes] = useState(1);

  function handleStartSpeaker(sid) {
    if (currentSpeaker === sid) {
      stopSpeaking(sid);
    } else {
      if (currentSpeaker) {
        stopSpeaking(currentSpeaker);
      }
      startSpeaking(sid);
    }
  }

  function handleTransfer() {
    if (!transferFrom || !transferTo || transferFrom === transferTo) {
      alert('בחרי משתתפים שונים');
      return;
    }

    const seconds = transferMinutes * 60;
    const success = transferTime(transferFrom, transferTo, seconds);
    
    if (success) {
      alert(`✅ הועברו ${transferMinutes} דקות בהצלחה`);
      setTransferFrom('');
      setTransferTo('');
      setTransferMinutes(1);
    }
  }

  const regularParticipants = participants.filter(p => {
    const times = participantTimes[p.sid];
    return times && times.role !== 'moderator';
  });

  return (
    <div className="moderator-panel">
      <h3 className="moderator-panel-title">
        👑 פאנל מנחה
      </h3>

      {/* רשימת משתתפים */}
      <div className="moderator-section">
        <h4 className="moderator-section-title">
          ניהול דוברים:
        </h4>

        {regularParticipants.map(p => {
          const times = participantTimes[p.sid] || {};
          const isSpeaking = currentSpeaker === p.sid;
          const remaining = times.allocated - times.used;

          return (
            <div 
              key={p.sid} 
              className={`moderator-participant-item ${isSpeaking ? 'speaking' : ''}`}
            >
              <div className="moderator-participant-header">
                <span className="moderator-participant-name">
                  {p.identity}
                </span>
                <button
                  onClick={() => handleStartSpeaker(p.sid)}
                  className={`moderator-speaker-btn ${isSpeaking ? 'stop' : ''}`}
                >
                  {isSpeaking ? '⏸️ עצור' : '▶️ התחל'}
                </button>
              </div>

              <div className={`moderator-participant-time ${remaining < 60 ? 'low' : 'normal'}`}>
                נותר: {formatTime(remaining)}
              </div>
            </div>
          );
        })}
      </div>

      {/* העברת זמן */}
      <div className="moderator-section moderator-transfer-section">
        <h4 className="moderator-section-title">
          העברת זמן:
        </h4>

        <div className="moderator-transfer-form">
          {/* מי */}
          <select
            value={transferFrom}
            onChange={(e) => setTransferFrom(e.target.value)}
            className="moderator-select"
          >
            <option value="">מי?</option>
            {regularParticipants.map(p => (
              <option key={p.sid} value={p.sid}>{p.identity}</option>
            ))}
          </select>

          {/* למי */}
          <select
            value={transferTo}
            onChange={(e) => setTransferTo(e.target.value)}
            className="moderator-select"
          >
            <option value="">למי?</option>
            {regularParticipants.map(p => (
              <option key={p.sid} value={p.sid}>{p.identity}</option>
            ))}
          </select>

          {/* כמה דקות */}
          <input
            type="number"
            min="1"
            max="10"
            value={transferMinutes}
            onChange={(e) => setTransferMinutes(parseInt(e.target.value) || 1)}
            placeholder="דקות"
            className="moderator-input"
          />

          <button
            onClick={handleTransfer}
            disabled={!transferFrom || !transferTo}
            className="moderator-transfer-btn"
          >
            ↔️ העבר זמן
          </button>
        </div>
      </div>
    </div>
  );
}