//  @author chedvielbaz

import React, { useEffect, useRef, useState } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const containerRef = useRef();
  const videoContainerRef = useRef();
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTracksRef = useRef(new Set());
  const audioElementsRef = useRef([]);

  useEffect(() => {
    if (!participant) return;

    console.log('🎬 ParticipantVideo mount עבור:', participant.identity);

    function attachAudioTrack(track) {
      console.log('🔊 מצמיד audio track');
      const audioElement = track.attach();
      audioElement.setAttribute('autoplay', '');
      audioElement.setAttribute('playsinline', '');
      audioElement.muted = isLocal;
      audioElement.play().catch(err => {
        console.log('Audio autoplay נחסם:', err.name);
      });
      document.body.appendChild(audioElement);
      audioElementsRef.current.push({ track, element: audioElement });
      
      return audioElement;
    }

    function attachVideoTrack(track) {
      if (!videoContainerRef.current) {
        console.warn('⚠️ videoContainerRef לא זמין');
        return;
      }

      console.log('📹 מצמיד video track:', track.name);

      attachedTracksRef.current.forEach(({ track: oldTrack, element }) => {
        if (element.parentNode) {
          oldTrack.detach(element);
        }
      });
      attachedTracksRef.current.clear();

      setHasVideo(track.isEnabled);

      try {
        const element = track.attach();
        
        element.classList.add('participant-video-element');
        if (isLocal) element.classList.add('mirrored');

        element.setAttribute('autoplay', '');
        element.setAttribute('playsinline', '');
        element.setAttribute('webkit-playsinline', '');
        element.muted = isLocal;
        element.style.cssText = 'width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0;';

        const playPromise = element.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn('⚠️ autoplay נכשל:', err.name);
          });
        }

        // 🔧 תיקון קריטי: בדוק שה-container עדיין קיים לפני הוספה
        if (videoContainerRef.current) {
          videoContainerRef.current.appendChild(element);
        } else {
          console.warn('⚠️ videoContainerRef נעלם לפני הוספת element');
          return;
        }

        const handleEnabled = () => {
          console.log('✅ Video enabled');
          setHasVideo(true);
            element.style.display = '';
        };

        const handleDisabled = () => {
          console.log('❌ Video disabled');
          setHasVideo(false);
            element.style.display = 'none';
        };

        track.on('enabled', handleEnabled);
        track.on('disabled', handleDisabled);

        attachedTracksRef.current.add({ 
          track, 
          element,
          handleEnabled,
          handleDisabled
        });

        console.log('✅ Video track מוכן!');
      } catch (e) {
        console.error('❌ שגיאה ב-attachVideoTrack:', e);
      }
    }

    function processExistingTracks() {
      participant.audioTracks.forEach(publication => {
        if (publication.track) {
          console.log('🔊 Audio track קיים נמצא');
          attachAudioTrack(publication.track);
        }
      });

      participant.videoTracks.forEach(publication => {
        if (publication.track && publication.track.name !== 'screen') {
          console.log('✅ Video track קיים נמצא:', publication.trackName);
          attachVideoTrack(publication.track);
        }
      });
    }

    function handleTrackSubscribed(track) {
      if (track.kind === 'audio') {
        console.log('🎧 Audio track חדש הגיע');
        attachAudioTrack(track);
      }
      
      if (track.kind === 'video' && track.name !== 'screen') {
        console.log('📥 Video track חדש הגיע:', track.name);
        attachVideoTrack(track);
      }
    }

    function handleTrackUnsubscribed(track) {
      console.log('📤 Track unsubscribed:', track.kind, track.name);
      
      if (track.kind === 'video' && track.name !== 'screen') {
        let itemToRemove = null;
        attachedTracksRef.current.forEach((item) => {
          if (item.track === track) {
            itemToRemove = item;
          }
        });

        if (itemToRemove) {
          const { element, handleEnabled, handleDisabled } = itemToRemove;
          try {
            if (handleEnabled) track.off('enabled', handleEnabled);
            if (handleDisabled) track.off('disabled', handleDisabled);
            
            if (element.parentNode) {
              track.detach(element);
              console.log('✅ Track detached safely');
            }
            
            attachedTracksRef.current.delete(itemToRemove);
          } catch (e) {
            console.warn('⚠️ שגיאה ב-unsubscribe:', e);
          }
        }
        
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
      
      attachedTracksRef.current.forEach(({ track, element, handleEnabled, handleDisabled }) => {
        try {
          if (handleEnabled) track.off('enabled', handleEnabled);
          if (handleDisabled) track.off('disabled', handleDisabled);
          
          if (element.parentNode) {
            track.detach(element);
            console.log('✅ Video track detached in cleanup');
          }
        } catch (e) {
          console.warn('⚠️ שגיאה בניקוי track:', e);
        }
      });
      attachedTracksRef.current.clear();
      
      // ניקוי audio elements
     audioElementsRef.current.forEach(({ track, element }) => {
  try {
    if (element.parentNode) {
      track.detach(element);
    }
  } catch (e) {
    console.warn('⚠️ שגיאה בהסרת audio:', e);
  }
});
      audioElementsRef.current = [];
    };
  }, [participant?.sid, isLocal]);

  // ניקוי סופי בזמן unmount אמיתי
  useEffect(() => {
    return () => {
      console.log('🗑️ Component unmounting');
      
      attachedTracksRef.current.forEach(({ track, element, handleEnabled, handleDisabled }) => {
        try {
          if (handleEnabled) track.off('enabled', handleEnabled);
          if (handleDisabled) track.off('disabled', handleDisabled);
          
          if (element.parentNode) {
            track.detach(element);
          }
        } catch (e) {
          // שקט - unmount
        }
      });
      attachedTracksRef.current.clear();
    };
  }, []);

  const displayName = isLocal ? 'את/ה' : (participant?.identity || 'משתתף');

  return (
    <div
      ref={containerRef}
      className={`participant-box ${isLocal ? 'local-video' : 'remote-video'} ${isDominant ? 'dominant-speaker' : ''} ${isMain ? 'main-video' : ''}`}
    >
      <div 
        ref={videoContainerRef}
        className="video-thumb"
        style={{ position: 'relative', width: '100%', height: '100%' }}
      />
      
      {!hasVideo && (
        <div className="video-placeholder" style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'rgba(0,0,0,0.7)',
          zIndex: 1
        }}>
          <div className="placeholder-icon">📹❌</div>
          <div className="placeholder-name">{displayName}</div>
          <div className="placeholder-status">מצלמה כבויה</div>
        </div>
      )}
      
      {hasVideo && (
        <div className="participant-name-badge" style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          zIndex: 2
        }}>
          {displayName}
          {isDominant && ' 🎤'}
        </div>
      )}
    </div>
  );
}