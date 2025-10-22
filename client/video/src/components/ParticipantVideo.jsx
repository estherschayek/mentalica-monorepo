import React, { useEffect, useRef, useState } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef();
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTracksRef = useRef(new Set());

  useEffect(() => {
    if (!participant) return;

    console.log('🎬 ParticipantVideo useEffect רץ עבור:', participant.identity);
    console.log('📹 מספר tracks:', participant.tracks.size);

    // פונקציה להצמדת מסלול וידאו ל-DOM
    function trackSubscribed(track) {
      console.log('📥 trackSubscribed קורא:', track.kind);
      if (track.kind === 'video') {
        attachVideoTrack(track);
      }
    }

    // פונקציה להסרת מסלול וידאו מה-DOM
    function trackUnsubscribed(track) {
      console.log('📤 trackUnsubscribed קורא:', track.kind);
      if (track.kind === 'video') {
        detachVideoTrack(track);
      }
    }

    // פונקציה לניהול הפעלה/כיבוי של מסלול
    function trackEnabled(track) {
      console.log('✅ trackEnabled קורא:', track.kind);
      if (track.kind === 'video') {
        setHasVideo(true);
      }
    }

    function trackDisabled(track) {
      console.log('❌ trackDisabled קורא:', track.kind);
      if (track.kind === 'video') {
        setHasVideo(false);
      }
    }

    // 🆕 הצמדת מסלולים קיימים - גם אלה שכבר פורסמו!
    participant.tracks.forEach(publication => {
      console.log('🔍 בודק publication:', {
        kind: publication.kind,
        trackName: publication.trackName,
        isSubscribed: publication.isSubscribed,
        track: publication.track
      });

      // עבור local participant - ה-track כבר קיים
      if (publication.track) {
        console.log('✅ Track כבר קיים, מצמיד אותו');
        trackSubscribed(publication.track);
      }
      // עבור remote participants - צריך לחכות ל-subscription
      else if (publication.isSubscribed) {
        console.log('⏳ Track עדיין לא נטען, מחכה...');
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
      
      // ✅ ניקוי כל המסלולים המצומדים - עם בדיקה!
      attachedTracksRef.current.forEach(({ track, element }) => {
        try {
          // 🔍 בדיקה חשובה: האם האלמנט עדיין ב-DOM?
          if (element.parentNode) {
            track.detach(element);
          }
        } catch (e) {
          console.error('שגיאה בניקוי מסלול:', e);
        }
      });
      attachedTracksRef.current.clear();
    };
  }, [participant]);

  function attachVideoTrack(track) {
    console.log('🎥 attachVideoTrack נקרא!');
    console.log('📹 track:', track);
    console.log('📺 videoRef.current:', videoRef.current);
    
    if (!videoRef.current) {
      console.error('❌ videoRef.current הוא null!');
      return;
    }

    try {
      // 🔑 קודם - עדכן את ה-state!
      console.log('📊 מעדכן state: hasVideo = true');
      setHasVideo(track.isEnabled);

      // חכה רגע קטן שהאווטאר יוסר
      setTimeout(() => {
        if (!videoRef.current) return;

        // 🧹 ניקוי tracks ישנים
        console.log('🧹 מנקה tracks ישנים מה-Set...');
        attachedTracksRef.current.forEach(({ track: oldTrack, element }) => {
          try {
            console.log('🗑️ מסיר track ישן:', oldTrack.name);
            if (element && element.parentNode) {
              oldTrack.detach(element);
            }
            if (element && element.parentNode === videoRef.current) {
              videoRef.current.removeChild(element);
            }
          } catch (e) {
            console.warn('⚠️ שגיאה בניקוי:', e.message);
          }
        });
        attachedTracksRef.current.clear();
        console.log('✅ ניקוי הושלם');

        // יצירת אלמנט וידאו חדש
        console.log('🎬 יוצר אלמנט וידאו...');
        const element = track.attach();
        console.log('✅ אלמנט נוצר:', element);
        
        // עיצוב
        element.style.width = '100%';
        element.style.height = '100%';
        element.style.objectFit = 'cover';
        element.style.borderRadius = '18px';
        element.style.transform = isLocal ? 'scaleX(-1)' : 'none';
        
        // הוספה ל-DOM
        console.log('➕ מוסיף אלמנט ל-DOM...');
        videoRef.current.appendChild(element);
        console.log('✅ אלמנט נוסף בהצלחה');
        
        // שמירה
        attachedTracksRef.current.add({ track, element });
        console.log('🎉 attachVideoTrack הושלם בהצלחה!');
      }, 0);
      
    } catch (e) {
      console.error('❌ שגיאה חמורה ב-attachVideoTrack:', e);
      console.error('Stack:', e.stack);
    }
  }

  function detachVideoTrack(track) {
    const attachedData = Array.from(attachedTracksRef.current)
      .find(item => item.track === track);
    
    if (attachedData) {
      try {
        // ✅ גם כאן נוסיף בדיקה למען הזהירות
        if (attachedData.element.parentNode) {
          track.detach(attachedData.element);
        }
        attachedTracksRef.current.delete(attachedData);
        setHasVideo(false);
      } catch (e) {
        console.error('שגיאה בהסרת מסלול וידאו:', e);
      }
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