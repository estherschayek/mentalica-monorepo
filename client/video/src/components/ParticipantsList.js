import React from 'react';

// קומפוננטת ParticipantsList – מציגה רשימה של משתתפי השיחה
// מדגישה את הדובר המרכזי ומציגה סטטוס מיקרופון ומצלמה לכל משתתף
export default function ParticipantsList({ participants, dominantSpeakerSid }) {
  return (
    <ul className="participants-list">
      {participants.map(p => {
        // בוחרים את המסלולים הראשיים של אודיו ווידאו לכל משתתף
        const audioTrack = Array.from(p.audioTracks.values())[0]?.track;
        const videoTrack = Array.from(p.videoTracks.values())[0]?.track;
        // בדיקה אם המשתתף הוא הדובר המרכזי
        const isDominant = p.sid === dominantSpeakerSid;

        return (
          <li
            key={p.sid}
            className={`participant-list-item ${isDominant ? 'dominant' : ''}`}
          >
            {/* שם המשתתף */}
            <span>{p.identity}</span>
            {/* סמל מיקרופון – מופעל/מושתק */}
            <span>{audioTrack?.isEnabled ? '🎤' : '🔇'}</span>
            {/* סמל מצלמה – פעילה/לא פעילה */}
            <span>{videoTrack ? '📹' : '❌'}</span>
          </li>
        );
      })}
    </ul>
  );
}
