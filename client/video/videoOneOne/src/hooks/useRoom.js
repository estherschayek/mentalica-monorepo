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
  const participantsMapRef = useRef(new Map());

  const updateParticipants = useCallback((room) => {
    if (!room) return;

    const newParticipants = [
      room.localParticipant,
      ...Array.from(room.participants.values())
    ];

    const currentSids = new Set(newParticipants.map(p => p.sid));
    const existingSids = new Set(participantsMapRef.current.keys());

    const hasChanged = 
      currentSids.size !== existingSids.size ||
      ![...currentSids].every(sid => existingSids.has(sid));

    if (hasChanged) {
      console.log('🔄 עדכון משתתפים:', Array.from(currentSids));
      participantsMapRef.current.clear();
      newParticipants.forEach(p => participantsMapRef.current.set(p.sid, p));
      setParticipants(newParticipants);
    }
  }, []);

  async function joinRoom(roomName, identity) {
    roomName = roomName.trim();
    identity = identity.trim();
    
    console.log('%c📡 מתחיל תהליך הצטרפות...', 'color: #4facfe; font-weight: bold;', { roomName, identity });

    if (!roomName) {
      setError('נא להזין שם חדר');
      return false;
    }
    
    if (!identity) {
      setError('נא להזין שם משתמש');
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
        
        // 🆕 זיהוי מדויק של "מכשיר תפוס"
        if (e.name === 'NotReadableError') {
          setError('⚠️ המצלמה או המיקרופון כבר בשימוש. אנא סגור אפליקציות/טאבים אחרים.');
          console.warn('%c🔴 מכשיר תפוס - מנסה חלופות', 'color: orange; font-weight: bold;');
        }
        
        const tracks = [];
        
        // ניסיון ליצור וידאו בלבד
        try {
          const videoTrack = await Video.createLocalVideoTrack({ width: 640, height: 480 });
          tracks.push(videoTrack);
          console.log('%c✅ מסלול וידאו נוצר בהצלחה', 'color: #4caf50;');
        } catch (videoError) {
          console.warn('%c⚠️ לא ניתן ליצור מסלול וידאו:', 'color: orange;', videoError.name);
          
          if (videoError.name === 'NotReadableError') {
            setError('⚠️ המצלמה תפוסה. ממשיך בלי וידאו...');
          }
        }
        
        // ניסיון ליצור אודיו בלבד
        try {
          const audioTrack = await Video.createLocalAudioTrack();
          tracks.push(audioTrack);
          console.log('%c✅ מסלול אודיו נוצר בהצלחה', 'color: #4caf50;');
        } catch (audioError) {
          console.warn('%c⚠️ לא ניתן ליצור מסלול אודיו:', 'color: orange;', audioError.name);
          
          if (audioError.name === 'NotReadableError') {
            setError('⚠️ המיקרופון תפוס. ממשיך בלי אודיו...');
          }
        }
        
        if (tracks.length === 0) {
          console.error('%c❌ לא ניתן ליצור אף track!', 'color: red;');
          
          if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
            setError('🚫 ההרשאות למצלמה ומיקרופון נחסמו. אנא אפשרי גישה בהגדרות הדפדפן.');
          } else if (e.name === 'NotFoundError') {
            setError('❌ לא נמצאו מצלמה או מיקרופון. האם הם מחוברים?');
          } else if (e.name === 'NotReadableError') {
            setError('🔴 המצלמה והמיקרופון תפוסים על ידי אפליקציה אחרת.\n\n💡 טיפ: סגור טאבים/אפליקציות אחרות שמשתמשים במצלמה.');
            
            // 🆕 נסה להמשיך בלי מדיה
            console.log('%c🔧 ממשיך בלי מדיה...', 'color: #ff9800;');
          } else {
            setError('❌ לא ניתן לגשת למצלמה או מיקרופון. בדקי את ההרשאות.');
          }
          
          setIsConnecting(false);
          
          // 🆕 אפשר להמשיך גם בלי מדיה אם זה "Device in use"
          if (e.name === 'NotReadableError') {
            console.log('%c⚡ ממשיך בלי מדיה - רק צ\'אט', 'color: #2196f3;');
            localTracks = []; // המשך עם data track בלבד
          } else {
            return false;
          }
        } else {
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
      updateParticipants(connectedRoom);

      function handleTrackSubscribed(track) {
        console.log('🎧 Track subscribed:', track.kind);
      }

      function handleTrackUnsubscribed(track) {
        console.log('📤 Track unsubscribed:', track.kind);
      }

      connectedRoom.participants.forEach(participant => {
        console.log('👤 מוסיף listeners למשתתף קיים:', participant.identity);
        participant.on('trackSubscribed', handleTrackSubscribed);
        participant.on('trackUnsubscribed', handleTrackUnsubscribed);

        participant.tracks.forEach(publication => {
          if (publication.isSubscribed && publication.track) {
            handleTrackSubscribed(publication.track);
          }
        });
      });

      function handleParticipantConnected(participant) {
        console.log('🆕 משתתף חדש התחבר:', participant.identity);
        participant.on('trackSubscribed', handleTrackSubscribed);
        participant.on('trackUnsubscribed', handleTrackUnsubscribed);

        participant.tracks.forEach(publication => {
          if (publication.isSubscribed && publication.track) {
            handleTrackSubscribed(publication.track);
          }
        });

        updateParticipants(connectedRoom);
      }

      function handleParticipantDisconnected(participant) {
        console.log('👋 משתתף התנתק:', participant.identity);
        updateParticipants(connectedRoom);
      }

      connectedRoom.on('participantConnected', handleParticipantConnected);
      connectedRoom.on('participantDisconnected', handleParticipantDisconnected);
      
      connectedRoom.on('dominantSpeakerChanged', p => {
        console.log('%c🎤 דובר מוביל השתנה:', 'color: #ffeb3b;', p ? p.identity : 'אין');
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

      connectedRoom.on('disconnected', (room, error) => {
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
    participantsMapRef.current.clear();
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
    }
  }

  function toggleVideo() {
    if (!room) return false;
    
    const videoPublications = Array.from(room.localParticipant.videoTracks.values());
    if (videoPublications.length === 0) return false;
    
    const publication = videoPublications.find(pub => 
      pub.track && pub.track.name !== 'screen'
    ) || videoPublications[0];
    
    if (!publication || !publication.track) return false;
    
    const track = publication.track;
    
    if (track.isEnabled) {
      track.disable();
    } else {
      track.enable();
    }
    
    return track.isEnabled;
  }

  function toggleAudio() {
    if (!room) return false;
    
    const audioPublications = Array.from(room.localParticipant.audioTracks.values());
    if (audioPublications.length === 0) return false;
    
    const publication = audioPublications[0];
    if (!publication || !publication.track) return false;
    
    const track = publication.track;
    
    if (track.isEnabled) {
      track.disable();
    } else {
      track.enable();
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