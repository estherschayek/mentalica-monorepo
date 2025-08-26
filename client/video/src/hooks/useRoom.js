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
        video: { width: 640 } 
      });
      
      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      const res = await fetch(`http://localhost:3001/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}`);
      
      if (!res.ok) {
        throw new Error(`שגיאת שרת טוקנים: ${res.status}`);
      }
      
      const data = await res.json();

      const connectedRoom = await Video.connect(data.token, {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
      });

      setRoom(connectedRoom);
      setParticipants([connectedRoom.localParticipant]);
      
      // התחברות לאירועים של החדר
      connectedRoom.participants.forEach(handleParticipantConnected);
      connectedRoom.on('participantConnected', handleParticipantConnected);
      connectedRoom.on('participantDisconnected', handleParticipantDisconnected);
      connectedRoom.on('dominantSpeakerChanged', p => setDominantSpeakerSid(p ? p.sid : null));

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
    setParticipants(prev => [...prev, participant]);
  }

  function handleParticipantDisconnected(participant) {
    setParticipants(prev => prev.filter(p => p.sid !== participant.sid));
  }

  function leaveRoom() {
    if (!room) return;
    
    room.localParticipant.tracks.forEach(pub => {
      const track = pub.track;
      if (track?.stop) track.stop();
      pub.unpublish();
    });
    
    room.disconnect();
    setRoom(null);
    setParticipants([]);
    setDominantSpeakerSid(null);
    setError('');
  }

  async function startScreenShare() {
    if (!room) return false;
    
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia();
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