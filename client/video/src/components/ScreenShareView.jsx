import React, { useRef, useEffect, useState } from 'react';

export default function ScreenShareView({ participant }) {
  const screenRef = useRef(); 
  const [hasScreen, setHasScreen] = useState(false);

  useEffect(() => {
    if (!participant || !screenRef.current) {
      console.log('⚠️ participant או ref לא מוכנים');
      return;
    }

    console.log('🖥️ ScreenShareView רץ, participant:', participant.identity);

    let screenTrack = null;
    let videoElement = null;

    // חיפוש screen track
    participant.videoTracks.forEach(publication => {
      if (publication.track && publication.track.name === 'screen') {
        screenTrack = publication.track;
        console.log('✅ מצאתי screen track!');
      }
    });

    if (screenTrack) {
      console.log('🔗 מצרף את ה-track ל-DOM...');
      
      videoElement = screenTrack.attach();
      
      videoElement.style.width = '100%';
      videoElement.style.height = '100%';
      videoElement.style.objectFit = 'contain';
      videoElement.style.background = '#000';
      videoElement.setAttribute('autoplay', '');
      videoElement.setAttribute('playsinline', '');
      
      screenRef.current.appendChild(videoElement);
      console.log('✅ הוסף ל-DOM!');
      
      setHasScreen(true);
      
      videoElement.play().catch(e => console.log('Play:', e.name));
    } else {
      console.log('❌ לא מצאתי screen track');
    }

    return () => {
      console.log('🧹 ניקוי');
      if (videoElement && screenRef.current) {
        if (videoElement.parentNode === screenRef.current) {
          screenRef.current.removeChild(videoElement);
        }
        if (screenTrack) {
          screenTrack.detach(videoElement);
        }
      }
    };
  }, [participant]);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: hasScreen ? '#000' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '20px',
      overflow: 'hidden',
      border: '3px solid #4facfe'
    }}>
      {!hasScreen && (
        <div style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '24px',
          gap: '20px'
        }}>
          <div style={{ fontSize: '64px' }}>🖥️</div>
          <div>ממתין לשיתוף מסך...</div>
          <div style={{ fontSize: '14px', opacity: 0.7 }}>{participant?.identity}</div>
        </div>
      )}

      <div ref={screenRef} style={{
        width: '100%',
        height: '100%',
        display: hasScreen ? 'flex' : 'none',
        alignItems: 'center',
        justifyContent: 'center'
      }} />

      {hasScreen && (
        <div style={{
          position: 'absolute',
          top: '15px',
          left: '15px',
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '25px',
          fontSize: '14px',
          fontWeight: '600'
        }}>
          🖥️ {participant?.identity} משתף/ת מסך
        </div>
      )}
    </div>
  );
}