import React, { useState } from 'react';

export default function ModeratorPanel({ 
  participants, 
  currentSpeaker,
  timeAllocations,
  speakingTimes,
  onStartSpeaking, 
  onStopSpeaking,
  onTransferTime 
}) {
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  function handleTransfer() {
    if (!transferFrom || !transferTo || transferFrom === transferTo) return;
    onTransferTime(transferFrom, transferTo, 60);
    setTransferFrom('');
    setTransferTo('');
  }

  return (
    <div className="moderator-panel">
      <h3>⭐ ניהול דוברים</h3>
      
      <ul className="speakers-list">
        {participants.map(p => (
          <li 
            key={p.sid}
            className={`speaker-item ${currentSpeaker === p.sid ? 'speaking' : ''}`}
          >
            <div className="speaker-info">
              <div className="speaker-name">{p.identity}</div>
              <div className="speaker-time-remaining">
                יתרה: {formatTime(timeAllocations[p.sid] || 0)}
              </div>
            </div>
            
            <button
              onClick={() => currentSpeaker === p.sid ? onStopSpeaking() : onStartSpeaking(p.sid)}
              className={`speaker-control-btn ${currentSpeaker === p.sid ? 'stop' : 'start'}`}
            >
              {currentSpeaker === p.sid ? 'עצור' : 'התחל'}
            </button>
          </li>
        ))}
      </ul>

      <div className="time-transfer">
        <h4>העברת זמן (דקה)</h4>
        
        <select 
          value={transferFrom} 
          onChange={e => setTransferFrom(e.target.value)}
          className="time-transfer-select"
        >
          <option value="">ממי?</option>
          {participants.map(p => (
            <option key={p.sid} value={p.sid}>
              {p.identity} ({formatTime(timeAllocations[p.sid] || 0)})
            </option>
          ))}
        </select>

        <select 
          value={transferTo} 
          onChange={e => setTransferTo(e.target.value)}
          className="time-transfer-select"
        >
          <option value="">למי?</option>
          {participants.map(p => (
            <option key={p.sid} value={p.sid}>
              {p.identity} ({formatTime(timeAllocations[p.sid] || 0)})
            </option>
          ))}
        </select>

        <button
          onClick={handleTransfer}
          disabled={!transferFrom || !transferTo}
          className="time-transfer-btn"
        >
          העבר זמן
        </button>
      </div>
    </div>
  );
}