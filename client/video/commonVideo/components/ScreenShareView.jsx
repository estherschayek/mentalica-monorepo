//  @author chedvielbaz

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
      if (videoElement && screenTrack && videoElement.parentNode) {
        screenTrack.detach(videoElement);
      }
    };
  }, [participant]);

  return (
    <div className={`screen-share-container ${hasScreen ? 'has-screen' : ''}`}>
      {!hasScreen && (
        <div className="screen-share-placeholder">
          <div className="screen-share-placeholder-icon">🖥️</div>
          <div>ממתין לשיתוף מסך...</div>
          <div className="screen-share-placeholder-identity">{participant?.identity}</div>
        </div>
      )}

      <div 
        ref={screenRef} 
        className={`screen-share-video-container ${!hasScreen ? 'hidden' : ''}`}
      />

      {hasScreen && (
        <div className="screen-share-label">
          🖥️ {participant?.identity} משתף/ת מסך
        </div>
      )}
    </div>
  );
}