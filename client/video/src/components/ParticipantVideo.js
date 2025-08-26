import React, { useEffect, useRef } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef();
  const attachedTracksRef = useRef(new Set());

  useEffect(() => {
    if (!participant) return;

    // פונקציה להצמדת מסלול וידאו ל-DOM
    function trackSubscribed(track) {
      if (track.kind === 'video') {
        try {
          const element = track.attach();
          element.style.width = '100%';
          element.style.height = '100%';
          element.style.objectFit = 'cover';
          element.style.borderRadius = '18px';
          
          if (videoRef.current) {
            // ניקוי וידאו קודם אם קיים
            while (videoRef.current.firstChild) {
              videoRef.current.removeChild(videoRef.current.firstChild);
            }
            
            videoRef.current.appendChild(element);
            attachedTracksRef.current.add({ track, element });
          }
        } catch (e) {
          console.error('שגיאה בהצמדת מסלול וידאו:', e);
        }
      }
    }

    // פונקציה להסרת מסלול וידאו מה-DOM
    function trackUnsubscribed(track) {
      if (track.kind === 'video') {
        const attachedData = Array.from(attachedTracksRef.current)
          .find(item => item.track === track);
        
        if (attachedData) {
          try {
            track.detach(attachedData.element);
            attachedTracksRef.current.delete(attachedData);
          } catch (e) {
            console.error('שגיאה בהסרת מסלול וידאו:', e);
          }
        }
      }
    }

    // הצמדת מסלולים קיימים
    participant.tracks.forEach(publication => {
      if (publication.track) {
        trackSubscribed(publication.track);
      }
    });

    // הוספת מאזינים לאירועים
    participant.on('trackSubscribed', trackSubscribed);
    participant.on('trackUnsubscribed', trackUnsubscribed);

    // ניקוי בעת סגירה או שינוי משתתף
    return () => {
      participant.off('trackSubscribed', trackSubscribed);
      participant.off('trackUnsubscribed', trackUnsubscribed);
      
      // ניקוי כל המסלולים המצומדים
      attachedTracksRef.current.forEach(({ track, element }) => {
        try {
          track.detach(element);
        } catch (e) {
          console.error('שגיאה בניקוי מסלול:', e);
        }
      });
      attachedTracksRef.current.clear();
    };
  }, [participant]);

  const displayName = isLocal ? 'את/ה' : (participant?.identity || 'משתתף');

  return (
    <div
      className={`participant-box ${isLocal ? 'local-video' : 'remote-video'} ${isDominant ? 'dominant-speaker' : ''} ${isMain ? 'main-video' : ''}`}
    >
      <div ref={videoRef} className="video-thumb">
        {/* אם אין וידאו, נציג אווטאר */}
        {!participant && (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            fontSize: '48px'
          }}>
            👤
          </div>
        )}
      </div>
      
      <span className="participant-name">
        {displayName}
        {isDominant && ' 🎤'}
      </span>
    </div>
  );
}