import React, { useState } from 'react';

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
    <div style={{
      position: 'fixed',
      top: '80px',
      left: '20px',
      width: '320px',
      maxHeight: 'calc(100vh - 180px)',
      background: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(20px)',
      borderRadius: '15px',
      border: '2px solid #fbbf24',
      padding: '20px',
      zIndex: 110,
      overflow: 'auto',
      boxShadow: '0 10px 30px rgba(251, 191, 36, 0.3)'
    }}>
      <h3 style={{
        fontSize: '18px',
        marginBottom: '16px',
        color: '#fbbf24',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        👑 פאנל מנחה
      </h3>

      {/* רשימת משתתפים */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ 
          fontSize: '14px', 
          marginBottom: '12px',
          color: '#ccc'
        }}>
          ניהול דוברים:
        </h4>

        {regularParticipants.map(p => {
          const times = participantTimes[p.sid] || {};
          const isSpeaking = currentSpeaker === p.sid;
          const remaining = times.allocated - times.used;

          return (
            <div key={p.sid} style={{
              background: isSpeaking ? 
                'rgba(239, 68, 68, 0.2)' : 
                'rgba(255, 255, 255, 0.05)',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '8px',
              border: isSpeaking ? 
                '2px solid #ef4444' : 
                '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ 
                  fontWeight: '600',
                  fontSize: '13px'
                }}>
                  {p.identity}
                </span>
                <button
                  onClick={() => handleStartSpeaker(p.sid)}
                  style={{
                    background: isSpeaking ? '#ef4444' : '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  {isSpeaking ? '⏸️ עצור' : '▶️ התחל'}
                </button>
              </div>

              <div style={{
                fontSize: '11px',
                color: remaining < 60 ? '#ef4444' : '#10b981',
                fontFamily: 'monospace'
              }}>
                נותר: {formatTime(remaining)}
              </div>
            </div>
          );
        })}
      </div>

      {/* העברת זמן */}
      <div style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        paddingTop: '16px'
      }}>
        <h4 style={{ 
          fontSize: '14px', 
          marginBottom: '12px',
          color: '#ccc'
        }}>
          העברת זמן:
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* מי */}
          <select
            value={transferFrom}
            onChange={(e) => setTransferFrom(e.target.value)}
            style={{
              padding: '8px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              fontSize: '12px'
            }}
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
            style={{
              padding: '8px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              fontSize: '12px'
            }}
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
            style={{
              padding: '8px',
              borderRadius: '6px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              fontSize: '12px'
            }}
          />

          <button
            onClick={handleTransfer}
            disabled={!transferFrom || !transferTo}
            style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              border: 'none',
              padding: '10px',
              borderRadius: '8px',
              fontSize: '13px',
              cursor: 'pointer',
              fontWeight: '600',
              opacity: (!transferFrom || !transferTo) ? 0.5 : 1
            }}
          >
            ↔️ העבר זמן
          </button>
        </div>
      </div>
    </div>
  );
}