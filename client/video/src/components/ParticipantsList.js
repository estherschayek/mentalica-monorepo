import React from 'react';

export default function ParticipantsList({ participants, dominantSpeakerSid }) {
  if (!participants || participants.length === 0) {
    return (
      <div className="participants-list">
        <div style={{ textAlign: 'center', color: '#ccc', fontSize: '14px' }}>
          אין משתתפים בחדר
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.4)',
      backdropFilter: 'blur(20px)',
      borderRadius: '15px',
      padding: '20px',
      margin: '20px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      maxHeight: '300px',
      overflowY: 'auto'
    }}>
      <h3 style={{ 
        marginBottom: '15px', 
        fontSize: '16px', 
        fontWeight: '600',
        color: '#4facfe' 
      }}>
        משתתפים ({participants.length})
      </h3>
      
      <ul className="participants-list" style={{ listStyle: 'none' }}>
        {participants.map(p => {
          const isDominant = p.sid === dominantSpeakerSid;
          const isLocal = p === participants[0]; // הניחוש שהראשון הוא המקומי
          
          return (
            <li 
              key={p.sid} 
              className={`participant-list-item ${isDominant ? 'dominant' : ''}`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                marginBottom: '8px',
                background: isDominant ? 
                  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' : 
                  'rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.3s ease'
              }}
            >
              <span style={{ fontWeight: '600' }}>
                {isLocal ? 'את/ה' : p.identity}
                {isDominant && ' 🎤'}
                {isLocal && ' (אתה)'}
              </span>
              
              <div style={{ display: 'flex', gap: '8px', fontSize: '12px' }}>
                {/* סטטוס חיבור */}
                <span style={{ 
                  color: isDominant ? '#fff' : '#4facfe',
                  fontSize: '10px'
                }}>
                  {p.state === 'connected' ? '🟢' : '🔴'}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}