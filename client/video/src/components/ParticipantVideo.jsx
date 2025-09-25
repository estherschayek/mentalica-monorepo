import React, { useEffect, useRef, useState } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef();
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTracksRef = useRef(new Map());

  useEffect(() => {
    if (!participant) return;

    // פונקציה להצמדת מסלול וידאו ל-DOM
    function trackSubscribed(track) {
      if (track.kind === 'video') {
        attachVideoTrack(track);
      }
    }

    // פונקציה להסרת מסלול וידאו מה-DOM
    function trackUnsubscribed(track) {
      if (track.kind === 'video') {
        detachVideoTrack(track);
      }
    }

    // פונקציה לניהול הפעלה/כיבוי של מסלול
    function trackEnabled(track) {
      if (track.kind === 'video') {
        setHasVideo(true);
      }
    }

    function trackDisabled(track) {
      if (track.kind === 'video') {
        setHasVideo(false);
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
    participant.on('trackEnabled', trackEnabled);
    participant.on('trackDisabled', trackDisabled);

    // ניקוי בעת סגירה או שינוי משתתף
    return () => {
      participant.off('trackSubscribed', trackSubscribed);
      participant.off('trackUnsubscribed', trackUnsubscribed);
      participant.off('trackEnabled', trackEnabled);
      participant.off('trackDisabled', trackDisabled);
      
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

  function attachVideoTrack(track) {
    if (!videoRef.current || !track) return;

    try {

      // אם כבר מחובר – דלג
    if (attachedTracksRef.current.has(track)) return;
      
    const element = track.attach();
      element.style.width = '100%';
      element.style.height = '100%';
      element.style.objectFit = 'cover';
      element.style.borderRadius = '18px';
      element.style.transform = isLocal ? 'scaleX(-1)' : 'none'; // מראה מקומית
      
      // ניקוי וידאו קודם אם קיים
      // Array.from(videoRef.current.childNodes)
      // .forEach(child => child.remove());
      videoRef.current.innerHTML = '';
      videoRef.current.appendChild(element);
      attachedTracksRef.current.set( track, element );
      setHasVideo(track.isEnabled ?? true);
      
    } catch (e) {
      console.error('שגיאה בהצמדת מסלול וידאו:', e);
    }
  }

  function detachVideoTrack(track) {
    if(!track) return;
    
  const element = attachedTracksRef.current.get(track);
  if (!element) return; // כבר נותק

    // const attachedData = Array.from(attachedTracksRef.current)
    //   .find(item => item.track === track);
    
    // if (attachedData) {
    //   try {
    //     track.detach(attachedData.element);
    //     attachedTracksRef.current.delete(attachedData);
    //     setHasVideo(false);
    //   } catch (e) {
    //     console.error('שגיאה בהסרת מסלול וידאו:', e);
    //   }
    // }

    try {
      // בדיקה שהאלמנט עדיין ב־DOM
      if (element.parentNode) {
        track.detach(element);
        element.remove();
      }
      attachedTracksRef.current.delete(track);
      setHasVideo(false);
    } catch (e) {
      console.error('שגיאה בהסרת מסלול וידאו:', e);
    }

  }

  const displayName = isLocal ? 'את/ה' : (participant?.identity || 'משתתף');

  return (
    <div
      className={`participant-box ${isLocal ? 'local-video' : 'remote-video'} ${isDominant ? 'dominant-speaker' : ''} ${isMain ? 'main-video' : ''}`}
      style={{
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        background: hasVideo ? 'transparent' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        border: isDominant ? '3px solid #4facfe' : '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: isDominant ? '0 0 20px rgba(79, 172, 254, 0.5)' : 'none',
        transition: 'all 0.3s ease'
      }}
    >
      <div ref={videoRef} className="video-thumb" style={{
        width: '100%',
        height: '100%',
        position: 'relative'
      }}>
        {/* אם אין וידאו, נציג אווטאר */}
        {!hasVideo && (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: isMain ? '64px' : '32px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            <div style={{ marginBottom: '10px' }}>👤</div>
            <div style={{ fontSize: isMain ? '18px' : '12px', textAlign: 'center' }}>
              {displayName}
            </div>
          </div>
        )}
      </div>
      
      {hasVideo && (
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '6px 12px',
          borderRadius: '15px',
          fontSize: '12px',
          fontWeight: '600',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          {displayName}
          {isDominant && ' 🎤'}
        </div>
      )}
    </div>
  );
}