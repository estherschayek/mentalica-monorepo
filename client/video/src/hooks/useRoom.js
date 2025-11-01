import { useState, useRef, useCallback } from 'react';
import Video, { LocalDataTrack, LocalVideoTrack } from 'twilio-video';

export function useRoom() {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [dominantSpeakerSid, setDominantSpeakerSid] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  
  const dataTrackRef = useRef(null);
  const screenTrackRef = useRef(null);
  
  // ✅ תיקון קריטי: שמירת SIDs במקום אובייקטים
  const participantSidsRef = useRef(new Set());

  // ✅ פונקציה לעדכון משתתפים - רק אם באמת השתנו
  const updateParticipants = useCallback((newParticipants) => {
    const newSids = new Set(newParticipants.map(p => p.sid));
    const currentSids = participantSidsRef.current;

    // בדיקה אם המשתתפים באמת השתנו
    if (newSids.size !== currentSids.size ||
        ![...newSids].every(sid => currentSids.has(sid))) {
      
      console.log('🔄 עדכון משתתפים:', [...newSids]);
      participantSidsRef.current = newSids;
      setParticipants(newParticipants);
    }
  }, []);

  async function joinRoom(roomName, identity) {
    roomName = roomName.trim();
    identity = identity.trim();
    
    console.log('%c📡 מתחיל תהליך הצטרפות...', 'color: #4facfe; font-weight: bold;', { roomName, identity });

    if (!roomName) {
      console.warn('%c⚠️ חסר שם חדר', 'color: orange;');
      setError('נא להזין שם חדר');
      return false;
    }
    
    if (!identity) {
      console.warn('%c⚠️ חסר שם משתמש', 'color: orange;');
      setError('נא להזין שם משתמש');
      return false;
    }
    
    if (identity.length < 1) {
      console.warn('%c⚠️ שם משתמש קצר מדי', 'color: orange;');
      setError('השם חייב להכיל לפחות תו אחד');
      return false;
    }
    
    if (roomName.length < 1) {
      console.warn('%c⚠️ שם חדר קצר מדי', 'color: orange;');
      setError('שם החדר חייב להכיל לפחות תו אחד');
      return false;
    }

    setIsConnecting(true);
    setError('');

    try {
      if (!dataTrackRef.current) {
        console.log('%c🎯 יוצר ערוץ נתונים חדש (DataTrack)...', 'color: #00bcd4;');
        dataTrackRef.current = new LocalDataTrack();
      }

      console.log('%c🎥 מנסה ליצור מסלולים מקומיים...', 'color: #03a9f4;');

      let localTracks = [];

      try {
        localTracks = await Video.createLocalTracks({ 
          audio: true, 
          video: { width: 640, height: 480 } 
        });
        console.log('%c✅ נוצרו מסלולים מקומיים:', 'color: #4caf50;', localTracks.map(t => t.kind));
      } catch (e) {
        console.warn('%c⚠️ לא ניתן ליצור אודיו ווידאו ביחד:', 'color: orange;', e.name);
        
        const tracks = [];
        
        try {
          const videoTrack = await Video.createLocalVideoTrack({ width: 640, height: 480 });
          tracks.push(videoTrack);
          console.log('%c✅ מסלול וידאו נוצר בהצלחה', 'color: #4caf50;');
        } catch (videoError) {
          console.warn('%c⚠️ לא ניתן ליצור מסלול וידאו:', 'color: orange;', videoError.name);
        }
        
        try {
          const audioTrack = await Video.createLocalAudioTrack();
          tracks.push(audioTrack);
          console.log('%c✅ מסלול אודיו נוצר בהצלחה', 'color: #4caf50;');
        } catch (audioError) {
          console.warn('%c⚠️ לא ניתן ליצור מסלול אודיו:', 'color: orange;', audioError.name);
        }
        
        if (tracks.length === 0) {
          console.error('%c❌ לא ניתן ליצור אף track!', 'color: red;');
          
          if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
            setError('🚫 ההרשאות למצלמה ומיקרופון נחסמו. אנא אפשרי גישה בהגדרות הדפדפן.');
          } else if (e.name === 'NotFoundError') {
            setError('❌ לא נמצאו מצלמה או מיקרופון. האם הם מחוברים?');
          } else {
            setError('❌ לא ניתן לגשת למצלמה או מיקרופון. בדקי את ההרשאות.');
          }
          
          setIsConnecting(false);
          return false;
        }
        
        localTracks = tracks;
        
        const hasVideo = tracks.some(t => t.kind === 'video');
        const hasAudio = tracks.some(t => t.kind === 'audio');
        
        if (hasVideo && !hasAudio) {
          setError('⚠️ לא ניתן לגשת למיקרופון. ממשיכים עם מצלמה בלבד.');
          console.log('%c📹 ממשיכים רק עם וידאו', 'color: #ff9800;');
        } else if (hasAudio && !hasVideo) {
          setError('⚠️ לא ניתן לגשת למצלמה. ממשיכים עם מיקרופון בלבד.');
          console.log('%c🎤 ממשיכים רק עם אודיו', 'color: #ff9800;');
        }
        
        setTimeout(() => setError(''), 5000);
      }

      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);
      console.log('%c📦 מסלולים שישמשו להתחברות:', 'color: #9c27b0;', validTracks.map(t => t.kind));

      const tokenUrl = `/api/video/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}`;
      console.log('%c🔑 שולח בקשת טוקן לשרת:', 'color: #ff9800;', tokenUrl);

      const res = await fetch(tokenUrl);
      console.log('%c📩 תגובת שרת:', 'color: #9e9e9e;', res.status, res.statusText);

      if (!res.ok) {
        throw new Error(`שגיאת שרת טוקנים: ${res.status}`);
      }

      const data = await res.json();
      console.log('%c🎫 טוקן שהתקבל מהשרת:', 'color: #8bc34a;', data?.token ? 'קיים ✅' : data);

      const connectOptions = {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
        preferredVideoCodecs: ['VP8', 'H264'],
        preferredAudioCodecs: ['opus', 'PCMU']
      };

      console.log('%c🔌 מנסה להתחבר לחדר...', 'color: #2196f3;', connectOptions);
      const connectedRoom = await Video.connect(data.token, connectOptions);
      console.log('%c🎉 התחברת בהצלחה לחדר:', 'color: #4caf50;', connectedRoom.name);

      setRoom(connectedRoom);
      
      // ✅ עדכון משתתפים עם הפונקציה החדשה
      const initialParticipants = [
        connectedRoom.localParticipant,
        ...Array.from(connectedRoom.participants.values())
      ];
      updateParticipants(initialParticipants);

      console.log('%c👥 משתתפים בחדר לאחר התחברות:', 'color: #00bfa5;', connectedRoom.participants.size);

      // ✅ תיקון קריטי: מאזינים לאירועים על המשתתפים הקיימים בלי להוסיף אותם שוב
      connectedRoom.participants.forEach(participant => {
        participant.on('trackSubscribed', handleTrackSubscribed);
        participant.on('trackUnsubscribed', handleTrackUnsubscribed);

        // טיפול ב-tracks שכבר subscribed
        participant.tracks.forEach(publication => {
          if (publication.isSubscribed) {
            handleTrackSubscribed(publication.track);
          }
        });
      });

      // ✅ Handler משופר למשתתף חדש
      function handleParticipantConnected(participant) {
        console.log('משתתף התחבר:', participant.identity);

        setParticipants(prev => {
          // בדיקה אם המשתתף כבר קיים במערך
          if (prev.some(p => p.sid === participant.sid)) {
            console.log('⚠️ משתתף כבר קיים:', participant.identity);
            return prev;
          }

          const newParticipants = [...prev, participant];
          // ✅ לא קוראים ל-updateParticipants כאן כי setParticipants כבר עושה את העדכון
          return newParticipants;
        });

        participant.tracks.forEach(publication => {
          if (publication.isSubscribed) {
            handleTrackSubscribed(publication.track);
          }
        });

        participant.on('trackSubscribed', handleTrackSubscribed);
        participant.on('trackUnsubscribed', handleTrackUnsubscribed);
      }

      // ✅ Handler משופר למשתתף שיצא
      function handleParticipantDisconnected(participant) {
        console.log('משתתף התנתק:', participant.identity);

        setParticipants(prev => {
          const newParticipants = prev.filter(p => p.sid !== participant.sid);
          // ✅ לא קוראים ל-updateParticipants כאן כי setParticipants כבר עושה את העדכון
          return newParticipants;
        });
      }

      function handleTrackSubscribed(track) {
        console.log('Track subscribed:', track.kind);
      }

      function handleTrackUnsubscribed(track) {
        console.log('Track unsubscribed:', track.kind);
      }

      // ✅ כבר טיפלנו במשתתפים הקיימים למעלה, רק מאזינים למשתתפים חדשים
      connectedRoom.on('participantConnected', handleParticipantConnected);
      connectedRoom.on('participantDisconnected', handleParticipantDisconnected);
      connectedRoom.on('dominantSpeakerChanged', p => {
        console.log('%c🎤 דובר מוביל השתנה:', 'color: #ffeb3b;', p ? p.sid : 'אין');
        setDominantSpeakerSid(p ? p.sid : null);
      });

      connectedRoom.on('reconnecting', error => {
        console.warn('%c🔄 מנסה להתחבר מחדש...', 'color: orange;', error);
        setError('🔄 מתחבר מחדש... אנא המתן');
      });

      connectedRoom.on('reconnected', () => {
        console.log('%c✅ התחבר מחדש בהצלחה', 'color: #4caf50;');
        setError('✅ חזרת לחיבור!');
        setTimeout(() => setError(''), 3000);
      });

      connectedRoom.on('disconnected', error => {
        console.warn('%c❌ התנתק מהחדר', 'color: red;', error);
        handleRoomDisconnected();
      });

      setIsConnecting(false);
      console.log('%c✅ תהליך הצטרפות הושלם בהצלחה', 'color: #4caf50; font-weight: bold;');
      return true;

    } catch (e) {
      console.error('%c💥 שגיאה בתהליך ההצטרפות:', 'color: red; font-weight: bold;', e);
      setError('לא ניתן להצטרף לחדר. בדקי את שרת הטוקנים וההרשאות למצלמה/מיקרופון.');
      setIsConnecting(false);
      return false;
    }
  }

  function handleRoomDisconnected() {
    setRoom(null);
    setParticipants([]);
    participantSidsRef.current = new Set();
    setDominantSpeakerSid(null);
  }

  function leaveRoom() {
    if (!room) return;
    
    try {
      room.localParticipant.tracks.forEach(pub => {
        const track = pub.track;
        if (track?.stop) track.stop();
        pub.unpublish();
      });
      
      room.disconnect();
    } catch (e) {
      console.error('שגיאה בעזיבת החדר:', e);
    }
    
    handleRoomDisconnected();
    setError('');
  }

  async function startScreenShare() {
    if (!room) return false;
    
    try {
      console.log('🖥️ מתחיל שיתוף מסך...');
      
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      
      console.log('✅ קיבלנו stream מהמסך');
      
      const screenTrack = new LocalVideoTrack(stream.getTracks()[0], {
        name: 'screen'
      });
      
      screenTrackRef.current = screenTrack;
      
      console.log('📺 Screen track נוצר:', screenTrack.name);
      
      await room.localParticipant.publishTrack(screenTrack);
      
      console.log('✅ Screen track פורסם בהצלחה!');
      
      screenTrack.mediaStreamTrack.onended = stopScreenShare;
      
      return true;
    } catch (e) {
      console.log('⚠️ שיתוף מסך בוטל או נכשל:', e.name);

      if (e.name === 'NotAllowedError' || e.name === 'AbortError') {
        console.log('❌ המשתמש ביטל את שיתוף המסך');
        return false;
      }
      
      console.error('❌ שגיאה בשיתוף מסך:', e);
      setError('לא ניתן לשתף מסך');
      return false;
    }
  }

  async function stopScreenShare() {
    console.log('🚨 stopScreenShare נקראה!');
    console.log('📹 screenTrackRef.current:', screenTrackRef.current);
    console.log('🏠 room:', room);
    
    if (!screenTrackRef.current || !room) {
      console.warn('⚠️ אין screen track או room לעצור');
      return;
    }
    
    try {
      console.log('📤 מפסיק לפרסם את ה-screen track...');
      await room.localParticipant.unpublishTrack(screenTrackRef.current);
      console.log('⏹️ עוצר את ה-track...');
      screenTrackRef.current.stop();
      console.log('✅ שיתוף מסך הופסק בהצלחה!');
    } catch (e) {
      console.error('❌ שגיאה בעצירת שיתוף מסך:', e);
    } finally {
      screenTrackRef.current = null;
      console.log('🧹 screenTrackRef נוקה');
    }
  }

  function toggleVideo() {
    if (!room) {
      console.warn('⚠️ אין room פעיל');
      return false;
    }
    
    console.log('🎥 toggleVideo נקרא');
    
    const videoPublications = Array.from(room.localParticipant.videoTracks.values());
    if (videoPublications.length === 0) {
      console.warn('⚠️ אין video tracks');
      return false;
    }
    
    const publication = videoPublications.find(pub => 
      pub.track && pub.track.name !== 'screen'
    ) || videoPublications[0];
    
    if (!publication || !publication.track) {
      console.warn('⚠️ לא נמצא video track');
      return false;
    }
    
    const track = publication.track;
    
    if (track.isEnabled) {
      console.log('📹 מכבה מצלמה...');
      track.disable();
      console.log('✅ מצלמה כבויה');
    } else {
      console.log('📹 מפעיל מצלמה...');
      track.enable();
      console.log('✅ מצלמה דלוקה');
    }
    
    return track.isEnabled;
  }

  function toggleAudio() {
    if (!room) {
      console.warn('⚠️ אין room פעיל');
      return false;
    }
    
    console.log('🎤 toggleAudio נקרא');
    
    const audioPublications = Array.from(room.localParticipant.audioTracks.values());
    
    if (audioPublications.length === 0) {
      console.warn('⚠️ אין audio tracks');
      return false;
    }
    
    const publication = audioPublications[0];
    if (!publication || !publication.track) {
      console.warn('⚠️ לא נמצא audio track');
      return false;
    }
    
    const track = publication.track;
    
    if (track.isEnabled) {
      console.log('🔇 משתיק מיקרופון...');
      track.disable();
      console.log('✅ מיקרופון מושתק');
    } else {
      console.log('🔊 מפעיל מיקרופון...');
      track.enable();
      console.log('✅ מיקרופון פעיל');
    }
    
    return track.isEnabled;
  }

  return {
    room,
    participants,
    dominantSpeakerSid,
    isConnecting,
    error,
    dataTrackRef,
    screenTrackRef,
    joinRoom,
    leaveRoom,
    startScreenShare,
    stopScreenShare,
    toggleVideo,
    toggleAudio,
    setError
  };
}