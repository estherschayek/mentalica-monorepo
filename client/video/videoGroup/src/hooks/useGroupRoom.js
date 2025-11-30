import { useState, useRef, useCallback } from 'react';
import Video, { LocalDataTrack, LocalVideoTrack } from 'twilio-video';

export function useGroupRoom() {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [currentSpeaker, setCurrentSpeaker] = useState(null);
  const [timeAllocations, setTimeAllocations] = useState({});
  const [speakingTimes, setSpeakingTimes] = useState({});
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState('participant'); 
  
  const dataTrackRef = useRef(null);
  const timersRef = useRef({});
  const screenTrackRef = useRef(null);
  const participantsMapRef = useRef(new Map());

  const TOTAL_TIME = 3600; // 60 דקות
  const MODERATOR_PERCENTAGE = 0.1;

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

  async function joinRoom(roomName, identity, role) {
    roomName = roomName.trim();
    identity = identity.trim();
    
    console.log('%c🎯 מתחיל הצטרפות לחדר קבוצתי...', 'color: #4facfe; font-weight: bold;', { roomName, identity, role });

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
    setUserRole(role);

    try {
      // יצירת DataTrack
      if (!dataTrackRef.current) {
        console.log('🎯 יוצר DataTrack...');
        dataTrackRef.current = new LocalDataTrack();
      }

      console.log('🎥 מנסה ליצור מסלולים מקומיים...');

      let localTracks = [];

      try {
        localTracks = await Video.createLocalTracks({ 
          audio: true, 
          video: { width: 640, height: 480 } 
        });
        console.log('✅ מסלולים מקומיים נוצרו:', localTracks.map(t => t.kind));
      } catch (e) {
        console.warn('⚠️ לא ניתן ליצור מסלולים:', e.name);
        
        if (e.name === 'NotReadableError') {
          setError('⚠️ המצלמה או המיקרופון תפוסים. ממשיך בלי מדיה...');
        }
        
        const tracks = [];
        
        try {
          const videoTrack = await Video.createLocalVideoTrack({ width: 640, height: 480 });
          tracks.push(videoTrack);
        } catch (videoError) {
          console.warn('⚠️ לא ניתן ליצור וידאו:', videoError.name);
        }
        
        try {
          const audioTrack = await Video.createLocalAudioTrack();
          tracks.push(audioTrack);
        } catch (audioError) {
          console.warn('⚠️ לא ניתן ליצור אודיו:', audioError.name);
        }
        
        localTracks = tracks;
      }

      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      // 🔧 תיקון קריטי: שרת videoGroup מאזין על /api/token ולא /api/video/token
      const tokenUrl = `/api/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}&role=${role}`;
      console.log('📡 שולח בקשה לטוקן:', tokenUrl);
      
      const res = await fetch(tokenUrl);
      if (!res.ok) {
        throw new Error(`שגיאת שרת: ${res.status}`);
      }
      const data = await res.json();
      console.log('✅ קיבלנו טוקן:', data);

      // התחברות לחדר
      console.log('🔌 מתחבר לחדר...');
      const connectedRoom = await Video.connect(data.token, {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
        preferredVideoCodecs: ['VP8', 'H264'],
        maxAudioBitrate: 16000
      });

      console.log('✅ התחברנו לחדר:', connectedRoom.name);

      setRoom(connectedRoom);
      updateParticipants(connectedRoom);

      // חישוב זמנים
      const participantCount = connectedRoom.participants.size + 1;
      const participantTime = Math.floor((TOTAL_TIME * (1 - MODERATOR_PERCENTAGE)) / participantCount);
      const moderatorTime = Math.floor(TOTAL_TIME * MODERATOR_PERCENTAGE);

      const allocations = {};
      allocations[connectedRoom.localParticipant.sid] = role === 'moderator' ? moderatorTime : participantTime;
      connectedRoom.participants.forEach(p => {
        allocations[p.sid] = participantTime;
      });
      setTimeAllocations(allocations);

      console.log('⏰ הקצבת זמנים:', allocations);

      // מאזינים לאירועים
      connectedRoom.on('participantConnected', (p) => {
        console.log('🆕 משתתף התחבר:', p.identity);
        updateParticipants(connectedRoom);
      });

      connectedRoom.on('participantDisconnected', (p) => {
        console.log('👋 משתתף התנתק:', p.identity);
        updateParticipants(connectedRoom);
      });

      connectedRoom.on('disconnected', (room, error) => {
        console.warn('❌ התנתקנו מהחדר', error);
        handleRoomDisconnected();
      });

      setIsConnecting(false);
      console.log('✅ תהליך הצטרפות הושלם!');
      return true;

    } catch (e) {
      console.error('❌ שגיאה בהצטרפות:', e);
      setError('לא ניתן להצטרף לחדר. בדקי את החיבור לשרת.');
      setIsConnecting(false);
      return false;
    }
  }

  function handleRoomDisconnected() {
    setRoom(null);
    setParticipants([]);
    participantsMapRef.current.clear();
    setCurrentSpeaker(null);
  }

  function startSpeaking(participantSid) {
    setCurrentSpeaker(participantSid);
    
    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: participantSid
      }));
    }

    timersRef.current[participantSid] = setInterval(() => {
      setSpeakingTimes(prev => ({
        ...prev,
        [participantSid]: (prev[participantSid] || 0) + 1
      }));
      
      setTimeAllocations(prev => ({
        ...prev,
        [participantSid]: Math.max(0, prev[participantSid] - 1)
      }));
    }, 1000);
  }

  function stopSpeaking() {
    if (currentSpeaker && timersRef.current[currentSpeaker]) {
      clearInterval(timersRef.current[currentSpeaker]);
      delete timersRef.current[currentSpeaker];
    }
    setCurrentSpeaker(null);

    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: null
      }));
    }
  }

  function transferTime(fromSid, toSid, amount = 60) {
    setTimeAllocations(prev => ({
      ...prev,
      [fromSid]: Math.max(0, prev[fromSid] - amount),
      [toSid]: prev[toSid] + amount
    }));

    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'timeTransfer',
        fromSid,
        toSid,
        amount
      }));
    }
  }

  async function startScreenShare() {
    if (!room) return false;
    
    try {
      console.log('🖥️ מתחיל שיתוף מסך...');
      
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      
      const screenTrack = new LocalVideoTrack(stream.getTracks()[0], {
        name: 'screen'
      });
      
      screenTrackRef.current = screenTrack;
      await room.localParticipant.publishTrack(screenTrack);
      
      // onended ייקבע ב-GroupRoom component
      
      console.log('✅ שיתוף מסך הופעל');
      return true;
    } catch (e) {
      console.error('❌ שגיאה בשיתוף מסך:', e);
      return false;
    }
  }

  async function stopScreenShare() {
    if (screenTrackRef.current && room) {
      try {
        await room.localParticipant.unpublishTrack(screenTrackRef.current);
        screenTrackRef.current.stop();
        screenTrackRef.current = null;
        console.log('✅ שיתוף מסך הופסק');
      } catch (e) {
        console.error('❌ שגיאה בעצירת שיתוף מסך:', e);
      }
    }
  }

  function toggleVideo() {
    if (!room) return false;
    
    const videoPublications = Array.from(room.localParticipant.videoTracks.values());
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

  function leaveRoom() {
    if (room) {
      Object.values(timersRef.current).forEach(clearInterval);
      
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
      setUserRole('participant');
    }
  }

  return {
    room,
    participants,
    currentSpeaker,
    timeAllocations,
    speakingTimes,
    isConnecting,
    error,
    userRole,
    dataTrackRef,
    screenTrackRef,
    joinRoom,
    startSpeaking,
    stopSpeaking,
    transferTime,
    startScreenShare,
    stopScreenShare,
    toggleVideo,
    toggleAudio,
    leaveRoom,
    setError,
    setCurrentSpeaker,
    setTimeAllocations
  };
}