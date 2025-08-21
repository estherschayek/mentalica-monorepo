export default function ParticipantsList({ participants, dominantSpeakerSid }) {
  return (
    <ul className="participants-list">
      {participants.map(p => {
        const isDominant = p.sid === dominantSpeakerSid;
        return (
          <li key={p.sid} className={`participant-list-item ${isDominant ? 'dominant' : ''}`}>
            <span>{p.identity}</span>
        
          </li>
        );
      })}
    </ul>
  );
}
