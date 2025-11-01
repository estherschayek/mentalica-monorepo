import React, { useRef, useEffect, useState } from 'react';

export default function ScreenShareView({ participant }) {
  const screenRef = useRef(); 
  const [hasScreen, setHasScreen] = useState(false); 
  const [screenTrack, setScreenTrack] = useState(null); 

  useEffect(() => {
    if (!participant) return;

    console.log('🖥️ ScreenShareView: מחפש screen track עבור:', participant.identity);

    function findAndAttachScreenTrack() {
      participant.videoTracks.forEach(publication => {
        const track = publication.track;
        
        if (track && (track.name === 'screen' || publication.trackName.includes('screen'))) {
          console.log('✅ מצאתי screen track!', track.name);
          
          const element = track.attach(); 
          
          element.style.background = '#000'; 
          
          if (screenRef.current) {
            screenRef.current.appendChild(element);
            setHasScreen(true);
            setScreenTrack(track);
          }
        }
      });
    }

    findAndAttachScreenTrack();

    function handleTrackSubscribed(track, publication, participant) {
      console.log('🎧 Track חדש:', track.kind, track.name);
      
      if (track.kind === 'video' && track.name === 'screen') {
        console.log('✅ screen track חדש התווסף!');
        findAndAttachScreenTrack();
      }
    }

    function handleTrackUnsubscribed(track, publication, participant) {
      if (track.kind === 'video' && track.name === 'screen') {
        console.log('❌ screen track הוסר');
        
        if (screenRef.current) {
          screenRef.current.innerHTML = '';
        }
        setHasScreen(false);
        setScreenTrack(null);
      }
    }

    participant.on('trackSubscribed', handleTrackSubscribed);
    participant.on('trackUnsubscribed', handleTrackUnsubscribed);

    return () => {
      participant.off('trackSubscribed', handleTrackSubscribed);
      participant.off('trackUnsubscribed', handleTrackUnsubscribed);
      
      if (screenTrack && screenRef.current) {
        const elements = screenRef.current.querySelectorAll('video');
        elements.forEach(el => {
          screenTrack.detach(el);
          el.remove();
        });
      }
    };
  }, [participant]);

  if (!hasScreen) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        fontSize: '18px',
        borderRadius: '20px'
      }}>
        🖥️ ממתין לשיתוף מסך...
      </div>
    );
  }

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: '#000',
      borderRadius: '20px',
      overflow: 'hidden',
      border: '2px solid #4facfe'
    }}>
      {/* התוכן המשותף */}
      <div ref={screenRef} style={{
        width: '100%',
        height: '100%'
      }} />

      {/* כותרת עם שם המשתף */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        background: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '20px',
        fontSize: '14px',
        fontWeight: '600',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        🖥️ {participant.identity} משתף/ת מסך
      </div>
    </div>
  );
}