import { useState, useRef, useCallback } from 'react';
import Video, { LocalDataTrack } from 'twilio-video';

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

  const TOTAL_TIME = 3600; // 60 דקות
  const MODERATOR_PERCENTAGE = 0.1;

  const updateParticipants = useCallback((room) => {
    if (!room) return;
    const newParticipants = [
      room.localParticipant,
      ...Array.from(room.participants.values())
    ];
    setParticipants(newParticipants);
  }, []);

  async function joinRoom(roomName, identity, role) {
    setIsConnecting(true);
    setError('');
    setUserRole(role); 

    try {
      if (!dataTrackRef.current) {
        dataTrackRef.current = new LocalDataTrack();
      }

      const localTracks = await Video.createLocalTracks({ 
        audio: true, 
        video: { width: 640, height: 480 } 
      });

      const tokenUrl = `/api/video/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}&role=${role}`;
      const res = await fetch(tokenUrl);
      const data = await res.json();

      const connectedRoom = await Video.connect(data.token, {
        name: roomName,
        tracks: [...localTracks, dataTrackRef.current],
        dominantSpeaker: true,
        preferredVideoCodecs: ['VP8'],
        maxAudioBitrate: 16000
      });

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

      connectedRoom.on('participantConnected', (p) => {
        updateParticipants(connectedRoom);
      });

      connectedRoom.on('participantDisconnected', (p) => {
        updateParticipants(connectedRoom);
      });

      setIsConnecting(false);
      return true;

    } catch (e) {
      console.error('Error joining room:', e);
      setError('לא ניתן להצטרף לחדר');
      setIsConnecting(false);
      return false;
    }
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
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      
      const screenTrack = new Video.LocalVideoTrack(stream.getTracks()[0], { name: 'screen' });
      screenTrackRef.current = screenTrack;
      
      await room.localParticipant.publishTrack(screenTrack);
      
      return true;
    } catch (e) {
      console.error('Screen share error:', e);
      return false;
    }
  }

  async function stopScreenShare() {
    if (screenTrackRef.current && room) {
      room.localParticipant.unpublishTrack(screenTrackRef.current);
      screenTrackRef.current.stop();
      screenTrackRef.current = null;
    }
  }

  function toggleVideo() {
    if (!room) return false;
    
    const publication = Array.from(room.localParticipant.videoTracks.values())[0];
    if (!publication) return false;
    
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
    
    const publication = Array.from(room.localParticipant.audioTracks.values())[0];
    if (!publication) return false;
    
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
      room.disconnect();
      setRoom(null);
      setParticipants([]);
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