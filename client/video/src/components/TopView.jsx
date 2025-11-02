import React from 'react';
import ParticipantVideo from './ParticipantVideo';

export default function TopView({ participants, dominantSpeakerSid, localParticipantSid, onSelectParticipant }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '150px',
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      gap: '10px',
      padding: '10px',
      overflowX: 'auto',
      zIndex: 100
    }}>
      {participants.map(p => (
        <div
          key={p.sid}
          onClick={() => onSelectParticipant(p)}
          style={{
            minWidth: '180px',
            height: '130px',
            cursor: 'pointer',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <ParticipantVideo
            participant={p}
            isLocal={p.sid === localParticipantSid}
            isDominant={p.sid === dominantSpeakerSid}
            isMain={false}
          />
        </div>
      ))}
    </div>
  );
}