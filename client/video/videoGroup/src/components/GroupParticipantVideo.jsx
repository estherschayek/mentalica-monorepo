import React, { useEffect, useRef, useState } from 'react';

export default function GroupParticipantVideo({ 
  participant, 
  isLocal, 
  isSpeaking, 
  isModerator,
  speakingTime,
  remainingTime
}) {
  const containerRef = useRef();
  const videoContainerRef = useRef();
  const audioContainerRef = useRef(); // ← תיקון בלבד!
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTracksRef = useRef(new Set());
  const audioElementsRef = useRef([]);
  const mountedRef = useRef(true); // ← תיקון בלבד!

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // ← תיקון בלבד!
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!participant) return;

    function attachAudioTrack(track) {
      // ← תיקון: שינוי מ-document.body ל-audioContainerRef
      if (!audioContainerRef.current) return null;
      
      const audioElement = track.attach();
      audioElement.setAttribute('autoplay', '');
      audioElement.setAttribute('playsinline', '');
      audioElement.muted = isLocal;
      audioElement.play().catch(err => {
        console.log('Audio autoplay נחסם:', err.name);
      });
      audioContainerRef.current.appendChild(audioElement); // ← תיקון!
      audioElementsRef.current.push({ track, element: audioElement });
      
      return audioElement;
    }

    function attachVideoTrack(track) {
      if (!videoContainerRef.current) return;

      attachedTracksRef.current.forEach(({ track: oldTrack, element }) => {
        // ← תיקון: הוספת בדיקת mounted
        if (mountedRef.current && element.parentNode) {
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
        element.muted = isLocal;
        element.style.cssText = 'width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0;';

        element.play().catch(err => {
          console.warn('⚠️ autoplay נכשל:', err.name);
        });

        if (videoContainerRef.current) {
          videoContainerRef.current.appendChild(element);
        }

        const handleEnabled = () => {
          setHasVideo(true);
          element.style.display = '';
        };

        const handleDisabled = () => {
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
      } catch (e) {
        console.error('❌ שגיאה ב-attachVideoTrack:', e);
      }
    }

    function processExistingTracks() {
      participant.audioTracks.forEach(publication => {
        if (publication.track) {
          attachAudioTrack(publication.track);
        }
      });

      participant.videoTracks.forEach(publication => {
        if (publication.track && publication.track.name !== 'screen') {
          attachVideoTrack(publication.track);
        }
      });
    }

    function handleTrackSubscribed(track) {
      if (track.kind === 'audio') {
        attachAudioTrack(track);
      }
      
      if (track.kind === 'video' && track.name !== 'screen') {
        attachVideoTrack(track);
      }
    }

    function handleTrackUnsubscribed(track) {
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
            
            // ← תיקון: הוספת בדיקת mounted
            if (mountedRef.current && element && element.parentNode) {
              track.detach(element);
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
      participant.off('trackSubscribed', handleTrackSubscribed);
      participant.off('trackUnsubscribed', handleTrackUnsubscribed);
      
      attachedTracksRef.current.forEach(({ track, element, handleEnabled, handleDisabled }) => {
        try {
          if (handleEnabled) track.off('enabled', handleEnabled);
          if (handleDisabled) track.off('disabled', handleDisabled);
          
          // ← תיקון: הוספת בדיקת mounted
          if (mountedRef.current && element && element.parentNode) {
            track.detach(element);
          }
        } catch (e) {
          console.warn('⚠️ שגיאה בניקוי track:', e);
        }
      });
      attachedTracksRef.current.clear();
      
      audioElementsRef.current.forEach(({ track, element }) => {
        try {
          // ← תיקון: הוספת בדיקת mounted
          if (mountedRef.current && element && element.parentNode) {
            track.detach(element);
          }
        } catch (e) {
          console.warn('⚠️ שגיאה בהסרת audio:', e);
        }
      });
      audioElementsRef.current = [];
    };
  }, [participant?.sid, isLocal]); // ← תיקון: participant?.sid במקום participant

  const displayName = isLocal ? 'את/ה' : (participant?.identity || 'משתתף');
  
  let frameClass = '';
  if (isSpeaking) frameClass = 'speaker-frame-green';
  else if (isModerator) frameClass = 'speaker-frame-gold';
  else frameClass = 'speaker-frame-red';

  return (
    <div
      ref={containerRef}
      className={`participant-box ${frameClass}`}
    >
      <div 
        ref={videoContainerRef}
        className="video-thumb"
      />
      
      {/* ← תיקון בלבד: audio container */}
      <div 
        ref={audioContainerRef}
        style={{ display: 'none' }}
      />
      
      {!hasVideo && (
        <div className="video-placeholder">
          <div className="placeholder-icon"></div>
          <div className="placeholder-name">{displayName}</div>
          <div className="placeholder-status">מצלמה כבויה</div>
        </div>
      )}
      
      <div className="participant-info">
        <div className="participant-name-display">
          {displayName}
          {isModerator && ' ⭐'}
          {isSpeaking && ' 🎤'}
        </div>
        <div className="participant-times">
          <span>זמן דיבור: {formatTime(speakingTime)}</span>
          <span>יתרה: {formatTime(remainingTime)}</span>
        </div>
      </div>
    </div>
  );
}