import React from 'react';

export default function ModeratorPanel({
  participants,
  currentSpeaker,
  timeAllocations,
  speakingTimes,
  onStartSpeaking,
  onStopSpeaking,
  onTransferTime
}) {
  const [transferFrom, setTransferFrom] = React.useState('');
  const [transferTo, setTransferTo] = React.useState('');
  const [transferAmount, setTransferAmount] = React.useState(1);

  function handleTransfer() {
    if (transferFrom && transferTo && transferAmount > 0) {
      // ← תיקון: כפול ב-60 כי transferAmount זה דקות!
      onTransferTime(transferFrom, transferTo, transferAmount * 60);
      setTransferFrom('');
      setTransferTo('');
      setTransferAmount(1);
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <>
      <h3>דוברים</h3>
      
      <ul className="speakers-list">
        {participants.map(p => {
          const isSpeaking = currentSpeaker === p.sid;
          const timeRemaining = timeAllocations[p.sid] || 0;
          const timeSpeaking = speakingTimes[p.sid] || 0;
          
          return (
            <li 
              key={p.sid} 
              className={`speaker-item ${isSpeaking ? 'speaking' : ''}`}
            >
              <div className="speaker-info">
                <span className="speaker-name">
                  {p.identity}
                  {isSpeaking && ' 🎤'}
                </span>
                <span className="speaker-time-remaining">
                  יתרה: {formatTime(timeRemaining)} | דיבור: {formatTime(timeSpeaking)}
                </span>
              </div>
              
              {!isSpeaking ? (
                <button 
                  className="speaker-control-btn start"
                  onClick={() => onStartSpeaking(p.sid)}
                >
                  התחל
                </button>
              ) : (
                <button 
                  className="speaker-control-btn stop"
                  onClick={() => onStopSpeaking(p.sid)}
                >
                  עצור
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="time-transfer">
        <h4>העברת זמן (דקות)</h4>
        
        <select 
          className="time-transfer-select"
          value={transferFrom}
          onChange={e => setTransferFrom(e.target.value)}
        >
          <option value="">מי מעביר?</option>
          {participants.map(p => (
            <option key={p.sid} value={p.sid}>
              {p.identity} ({formatTime(timeAllocations[p.sid] || 0)})
            </option>
          ))}
        </select>

        <select 
          className="time-transfer-select"
          value={transferTo}
          onChange={e => setTransferTo(e.target.value)}
        >
          <option value="">למי?</option>
          {participants.map(p => (
            <option key={p.sid} value={p.sid}>
              {p.identity}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          max="10"
          value={transferAmount}
          onChange={e => setTransferAmount(parseInt(e.target.value) || 1)}
          className="time-transfer-select"
          placeholder="דקות"
        />

        <button 
          className="time-transfer-btn"
          onClick={handleTransfer}
          disabled={!transferFrom || !transferTo || transferFrom === transferTo}
        >
          העבר {transferAmount} {transferAmount === 1 ? 'דקה' : 'דקות'}
        </button>
      </div>
    </>
  );
}