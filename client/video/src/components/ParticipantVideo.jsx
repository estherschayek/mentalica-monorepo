import React, { useEffect, useRef, useState } from 'react';

export default function ParticipantVideo({ participant, isLocal, isDominant, isMain }) {
  const videoRef = useRef();
  const [hasVideo, setHasVideo] = useState(false);
  const attachedTrackRef = useRef(null);
  const audioElementsRef = useRef([]); // 🆕 הוסף את זה!

  useEffect(() => {
    if (!participant) return;

    console.log('🎬 ParticipantVideo mount עבור:', participant.identity);

    function attachAudioTrack(track) {
      console.log('🔊 מצמיד audio track');
      const audioElement = track.attach();
      audioElement.setAttribute('autoplay', '');
      audioElement.setAttribute('playsinline', '');
      audioElement.muted = isLocal; // 🔇 רק משתמש מקומי מושתק
      audioElement.play().catch(err => {
        console.log('Audio autoplay נחסם, ננסה שוב בקליק:', err.name);
      });
      document.body.appendChild(audioElement);
      audioElementsRef.current.push(audioElement);
      
      return audioElement;
    }

    function attachVideoTrack(track) {
      // ... הקוד הקיים נשאר בדיוק אותו דבר
      if (!videoRef.current) {
        console.warn('⚠️ videoRef לא זמין');
        return;
      }

      console.log('📹 מצמיד video track:', track.name);

      if (attachedTrackRef.current?.track && attachedTrackRef.current.track !== track) {
        console.log('🔄 מחליף track קיים');
        detachCurrentTrack();
      }

      if (attachedTrackRef.current?.track === track) {
        console.log('ℹ️ Track כבר מצורף, מדלג');
        return;
      }

      setHasVideo(track.isEnabled);

      try {
        const element = track.attach();
        
        element.style.width = '100%';
        element.style.height = '100%';
        element.style.objectFit = 'cover';
        element.style.borderRadius = '18px';
        element.style.transform = isLocal ? 'scaleX(-1)' : 'none';

        element.setAttribute('autoplay', '');
        element.setAttribute('playsinline', '');
        element.setAttribute('webkit-playsinline', '');
        element.muted = isLocal;

        const playPromise = element.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn('⚠️ autoplay נכשל:', err.name);
          });
        }

        videoRef.current.appendChild(element);

        const handleEnabled = () => {
          console.log('✅ Video enabled');
          setHasVideo(true);
          if (element) {
            element.style.display = 'block';
          }
        };

        const handleDisabled = () => {
          console.log('❌ Video disabled');
          setHasVideo(false);
          if (element) {
            element.style.display = 'none';
          }
        };

        track.on('enabled', handleEnabled);
        track.on('disabled', handleDisabled);

        element.style.display = track.isEnabled ? 'block' : 'none';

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
      // ... הקוד הקיים נשאר בדיוק אותו דבר
      if (!attachedTrackRef.current) return;

      const { track, element, listeners } = attachedTrackRef.current;

      console.log('🧹 מנקה track:', track?.name);

      if (track && listeners) {
        try {
          track.off('enabled', listeners.handleEnabled);
          track.off('disabled', listeners.handleDisabled);
        } catch (e) {
          console.warn('⚠️ שגיאה בהסרת listeners:', e);
        }
      }

      if (element) {
        try {
          if (typeof element.pause === 'function') {
            element.pause();
          }
          
          element.srcObject = null;
          
          if (track) {
            track.detach(element);
          }
          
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
      // 🆕 הוסף את זה!
      participant.audioTracks.forEach(publication => {
        if (publication.track) {
          console.log('🔊 Audio track קיים נמצא');
          attachAudioTrack(publication.track);
        }
      });

      // הקוד הקיים של video
      participant.videoTracks.forEach(publication => {
        if (publication.track && publication.track.name !== 'screen') {
          console.log('✅ Track קיים נמצא:', publication.trackName);
          attachVideoTrack(publication.track);
        }
      });
    }

    function handleTrackSubscribed(track) {
      // 🆕 הוסף את זה!
      if (track.kind === 'audio') {
        console.log('🎧 Audio track חדש הגיע');
        attachAudioTrack(track);
      }
      
      // הקוד הקיים של video
      if (track.kind === 'video' && track.name !== 'screen') {
        console.log('📥 Track חדש הגיע:', track.name);
        attachVideoTrack(track);
      }
    }

    function handleTrackUnsubscribed(track) {
      if (track.kind === 'video' && track.name === 'screen') {
        console.log('📤 Screen track הוסר');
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
      
      // 🆕 הוסף את זה!
      audioElementsRef.current.forEach(el => {
        el.remove();
      });
      audioElementsRef.current = [];
    };
  }, [participant, isLocal]);

  const displayName = isLocal ? 'את/ה' : (participant?.identity || 'משתתף');

  return (
    // ... ה-JSX נשאר בדיוק אותו דבר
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