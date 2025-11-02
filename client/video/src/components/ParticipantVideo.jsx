import React, { useEffect, useRef, useState } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef();
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTrackRef = useRef(null);

  useEffect(() => {
    if (!participant) return;

    console.log('🎬 ParticipantVideo mount עבור:', participant.identity);

    function attachVideoTrack(track) {
      if (!videoRef.current) {
        console.warn('⚠️ videoRef לא זמין');
        return;
      }

      console.log('📹 מצמיד video track:', track.name);

      // ✅ תיקון: ניקוי רק אם יש track *שונה*
      if (attachedTrackRef.current?.track && attachedTrackRef.current.track !== track) {
        console.log('🔄 מחליף track קיים');
        detachCurrentTrack();
      }

      // אם כבר מצורף אותו track - לא עושים כלום
      if (attachedTrackRef.current?.track === track) {
        console.log('ℹ️ Track כבר מצורף, מדלג');
        return;
      }

      setHasVideo(track.isEnabled);

      try {
        const element = track.attach();
        
        // סטיילינג
        element.style.width = '100%';
        element.style.height = '100%';
        element.style.objectFit = 'cover';
        element.style.borderRadius = '18px';
        element.style.transform = isLocal ? 'scaleX(-1)' : 'none';

        // תכונות וידאו
        element.setAttribute('autoplay', '');
        element.setAttribute('playsinline', '');
        element.setAttribute('webkit-playsinline', '');
        element.muted = isLocal;

        // הפעלת וידאו
        const playPromise = element.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn('⚠️ autoplay נכשל:', err.name);
          });
        }

        // ✅ הוספה ל-DOM
        videoRef.current.appendChild(element);

        // Event listeners
        const handleEnabled = () => {
          console.log('✅ Video enabled');
          setHasVideo(true);
          // ✅ תיקון: הצג את ה-element
          if (element) {
            element.style.display = 'block';
          }
        };

        const handleDisabled = () => {
          console.log('❌ Video disabled');
          setHasVideo(false);
          // ✅ תיקון: הסתר את ה-element אבל אל תמחק אותו!
          if (element) {
            element.style.display = 'none';
          }
        };

        track.on('enabled', handleEnabled);
        track.on('disabled', handleDisabled);

        // ✅ עדכון display מיידי בהתאם למצב
        element.style.display = track.isEnabled ? 'block' : 'none';

        // שמירת הכל ב-ref
        attachedTrackRef.current = { 
          track, 
          element, 
          listeners: { handleEnabled, handleDisabled } 
        };

        console.log('✅ Video track מוכן!');
      } catch (e) {
        console.error('❌ שגיאה ב-attachVideoTrack:', e);
      }
    }

    function detachCurrentTrack() {
      if (!attachedTrackRef.current) return;

      const { track, element, listeners } = attachedTrackRef.current;

      console.log('🧹 מנקה track:', track?.name);

      // הסרת listeners
      if (track && listeners) {
        try {
          track.off('enabled', listeners.handleEnabled);
          track.off('disabled', listeners.handleDisabled);
        } catch (e) {
          console.warn('⚠️ שגיאה בהסרת listeners:', e);
        }
      }

      // ✅ ניקוי ה-element
      if (element) {
        try {
          // עצירת playback
          if (typeof element.pause === 'function') {
            element.pause();
          }
          
          // ניתוק stream
          element.srcObject = null;
          
          // ✅ ניתוק ה-track מה-element
          if (track) {
            track.detach(element);
          }
          
          // ✅ הסרה מה-DOM - אבל רק אם הוא עדיין שם!
          if (element.parentNode === videoRef.current) {
            videoRef.current.removeChild(element);
          }
        } catch (e) {
          console.warn('⚠️ שגיאה בניקוי element:', e);
        }
      }

      attachedTrackRef.current = null;
    }

    function processExistingTracks() {
      participant.videoTracks.forEach(publication => {
        if (publication.track && publication.track.name !== 'screen') {
          console.log('✅ Track קיים נמצא:', publication.trackName);
          attachVideoTrack(publication.track);
        }
      });
    }

    function handleTrackSubscribed(track) {
      if (track.kind === 'video' && track.name !== 'screen') {
        console.log('📥 Track חדש הגיע:', track.name);
        attachVideoTrack(track);
      }
    }

   function handleTrackUnsubscribed(track) {
  if (track.kind === 'video' && track.name === 'screen') {
    console.log('📤 Screen track הוסר');
    // רק screen tracks - לא עושים כלום, זה לא השייך לפה
  } else if (track.kind === 'video') {
    console.log('📤 Video track רגיל הוסר');
    detachCurrentTrack();
    setHasVideo(false);
  }
}

    processExistingTracks();

    participant.on('trackSubscribed', handleTrackSubscribed);
    participant.on('trackUnsubscribed', handleTrackUnsubscribed);

    return () => {
      console.log('🧹 ParticipantVideo cleanup עבור:', participant.identity);

      participant.off('trackSubscribed', handleTrackSubscribed);
      participant.off('trackUnsubscribed', handleTrackUnsubscribed);

      detachCurrentTrack();
    };
  }, [participant, isLocal]);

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
        {/* ✅ מסך כחול - מוצג רק כשאין וידאו */}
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
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1
          }}>
            <div style={{ marginBottom: '10px' }}>📹❌</div>
            <div style={{ fontSize: isMain ? '18px' : '12px', textAlign: 'center' }}>
              {displayName}
            </div>
            <div style={{ fontSize: isMain ? '14px' : '10px', color: 'rgba(255,255,255,0.7)' }}>
              מצלמה כבויה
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
          border: '1px solid rgba(255, 255, 255, 0.2)',
          zIndex: 2
        }}>
          {displayName}
          {isDominant && ' 🎤'}
        </div>
      )}
    </div>
  );
}