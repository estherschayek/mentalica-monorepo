import React, { useEffect, useRef } from 'react';

// קומפוננטת ParticipantVideo – מציגה את הוידאו של משתתף בשיחה
// מטפלת בחיבור/ניתוק של מסלול הווידאו של המשתתף אוטומטית
export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef(); // קישור לאלמנט שבו יוצג הוידאו

  useEffect(() => {
    const attached = new Set();

    // פונקציה שמטפלת בהצמדה של מסלול וידאו ל-DOM
    const trackSubscribed = (track) => {
      if (track.kind === 'video') {
        const el = track.attach();
        el.style.width = '100%';
        el.style.height = '100%';
        el.style.objectFit = 'cover';
        if (videoRef.current) {
          videoRef.current.appendChild(el);
          attached.add({ track, el });
        }
      }
    };

    // מצמידים את כל מסלולי הוידאו הקיימים של המשתתף
    for (const publication of participant.tracks.values()) {
      if (publication.track) trackSubscribed(publication.track);
    }

    // מאזינים לאירוע של חיבור מסלול חדש
    participant.on('trackSubscribed', trackSubscribed);

    // מנקים את המסלולים בעת הסרה או שינוי המשתתף
    return () => {
      participant.off('trackSubscribed', trackSubscribed);
      attached.forEach(({ track, el }) => {
        try { track.detach(el); } catch {}
        try { el.remove(); } catch {}
      });
    };
  }, [participant]);

  return (
    <div
      className={`participant-box ${isLocal ? 'local-video' : 'remote-video'} ${isDominant ? 'dominant-speaker' : ''} ${isMain ? 'main-video' : ''}`}
    >
      {/* כאן יוצג סרטון המשתתף */}
      <div ref={videoRef} className="video-thumb"></div>
      {/* שם המשתתף */}
      <span className="participant-name">{isLocal ? 'You' : participant.identity}</span>
    </div>
  );
}
