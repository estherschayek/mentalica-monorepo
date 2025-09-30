import { useState, useRef } from 'react';
import Video, { LocalDataTrack, LocalVideoTrack } from 'twilio-video';

export function useRoom() {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [dominantSpeakerSid, setDominantSpeakerSid] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  
  const dataTrackRef = useRef(null);
  const screenTrackRef = useRef(null);

  async function joinRoom(roomName, identity) {
    if (!roomName.trim() || !identity.trim()) {
      setError('נא למלא שם חדר ושם משתמש');
      return false;
    }

    setIsConnecting(true);
    setError('');

    try {
      if (!dataTrackRef.current) {
        dataTrackRef.current = new LocalDataTrack();
      }
      
      const localTracks = await Video.createLocalTracks({ 
        audio: true, 
        video: { width: 640, height: 480 } 
      });
      
      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      const res = await fetch(`/api/video/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}`);
      
      if (!res.ok) {
        throw new Error(`שגיאת שרת טוקנים: ${res.status}`);
      }
      
      const data = await res.json();

      // תיקון עיקרי: פורמט פרמטרים חדש
      const connectOptions = {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
        // הוספת אפשרויות נוספות לשיפור איכות
        preferredVideoCodecs: ['VP8', 'H264'],
        preferredAudioCodecs: ['opus', 'PCMU']
      };

      const connectedRoom = await Video.connect(data.token, connectOptions);

      setRoom(connectedRoom);
      setParticipants([connectedRoom.localParticipant]);
      
      // התחברות לאירועים של החדר
      connectedRoom.participants.forEach(handleParticipantConnected);
      connectedRoom.on('participantConnected', handleParticipantConnected);
      connectedRoom.on('participantDisconnected', handleParticipantDisconnected);
      connectedRoom.on('dominantSpeakerChanged', p => setDominantSpeakerSid(p ? p.sid : null));

      // הוספת מאזין לשגיאות חיבור
      connectedRoom.on('reconnecting', error => {
        console.warn('מנסה להתחבר מחדש...', error);
        setError('מנסה להתחבר מחדש...');
      });

      connectedRoom.on('reconnected', () => {
        console.log('התחבר מחדש בהצלחה');
        setError('');
      });

      connectedRoom.on('disconnected', error => {
        console.log('התנתק מהחדר', error);
        handleRoomDisconnected();
      });

      setIsConnecting(false);
      return true;

    } catch (e) {
      console.error('שגיאה בהתחברות:', e);
      setError('לא ניתן להצטרף לחדר. בדקי את שרת הטוקנים וההרשאות למצלמה/מיקרופון.');
      setIsConnecting(false);
      return false;
    }
  }

  function handleParticipantConnected(participant) {
    console.log('משתתף התחבר:', participant.identity);
    setParticipants(prev => [...prev, participant]);
    
    // הוספת מאזינים למסלולים של המשתתף החדש
    participant.tracks.forEach(publication => {
      if (publication.isSubscribed) {
        handleTrackSubscribed(publication.track);
      }
    });

    participant.on('trackSubscribed', handleTrackSubscribed);
    participant.on('trackUnsubscribed', handleTrackUnsubscribed);
  }

  function handleParticipantDisconnected(participant) {
    console.log('משתתף התנתק:', participant.identity);
    setParticipants(prev => prev.filter(p => p.sid !== participant.sid));
  }

  function handleTrackSubscribed(track) {
    console.log('Track subscribed:', track.kind);
  }

  function handleTrackUnsubscribed(track) {
    console.log('Track unsubscribed:', track.kind);
  }

  function handleRoomDisconnected() {
    setRoom(null);
    setParticipants([]);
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
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      const screenTrack = new LocalVideoTrack(stream.getTracks()[0]);
      screenTrackRef.current = screenTrack;
      
      await room.localParticipant.publishTrack(screenTrack);
      screenTrack.mediaStreamTrack.onended = stopScreenShare;
      return true;
    } catch (e) {
      console.error('שגיאה בשיתוף מסך:', e);
      setError('לא ניתן לשתף מסך');
      return false;
    }
  }

  async function stopScreenShare() {
    if (!screenTrackRef.current || !room) return;
    
    try {
      await room.localParticipant.unpublishTrack(screenTrackRef.current);
      screenTrackRef.current.stop();
    } catch (e) {
      console.error('שגיאה בעצירת שיתוף מסך:', e);
    } finally {
      screenTrackRef.current = null;
    }
  }

  function toggleVideo() {
    if (!room) return false;
    
    const pub = Array.from(room.localParticipant.videoTracks.values())[0];
    if (!pub) return false;
    
    const track = pub.track;
    track.isEnabled ? track.disable() : track.enable();
    return track.isEnabled;
  }

  function toggleAudio() {
    if (!room) return false;
    
    const pub = Array.from(room.localParticipant.audioTracks.values())[0];
    if (!pub) return false;
    
    const track = pub.track;
    track.isEnabled ? track.disable() : track.enable();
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