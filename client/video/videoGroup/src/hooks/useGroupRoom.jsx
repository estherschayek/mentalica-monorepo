import { useState, useRef, useCallback } from 'react';
import Video, { LocalDataTrack } from 'twilio-video';
import { createGroupRoom } from '../utils/roomApi';

export function useGroupRoom() {
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [dominantSpeakerSid, setDominantSpeakerSid] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [myRole, setMyRole] = useState('participant'); // 'moderator' or 'participant'
  
  const dataTrackRef = useRef(null);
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
      participantsMapRef.current.clear();
      newParticipants.forEach(p => participantsMapRef.current.set(p.sid, p));
      setParticipants(newParticipants);
    }
  }, []);

  async function joinRoom(roomName, identity, role = 'participant') {
    roomName = roomName.trim();
    identity = identity.trim();
    
    console.log('📡 מצטרף לחדר קבוצתי...', { roomName, identity, role });

    if (!roomName || !identity) {
      setError('נא להזין שם חדר ושם משתמש');
      return false;
    }

    setIsConnecting(true);
    setError('');
    setMyRole(role);

    try {
      // 🆕 שלב 1: יצירת/אימות קיום חדר בשרת
      console.log('🏗️ יוצר חדר קבוצתי...');
      const roomInfo = await createGroupRoom(roomName, 12);
      console.log('✅ חדר מוכן:', roomInfo);

      // שלב 2: יצירת DataTrack
      if (!dataTrackRef.current) {
        dataTrackRef.current = new LocalDataTrack();
      }

      // שלב 3: יצירת tracks מקומיים
      let localTracks = [];
      try {
        localTracks = await Video.createLocalTracks({ 
          audio: true, 
          video: { width: 640, height: 480 } 
        });
      } catch (e) {
        console.warn('⚠️ לא ניתן ליצור אודיו/וידאו:', e.name);
        setError('⚠️ בעיה במצלמה/מיקרופון. ממשיך בלי מדיה...');
      }

      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      // שלב 4: קבלת טוקן מהשרת
      const tokenUrl = `/api/video/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}&role=${role}`;
      const res = await fetch(tokenUrl);

      if (!res.ok) {
        throw new Error(`שגיאת שרת טוקנים: ${res.status}`);
      }

      const data = await res.json();

      // שלב 5: התחברות לחדר GROUP
      const connectOptions = {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: true,
        preferredVideoCodecs: ['VP8', 'H264'],
        preferredAudioCodecs: ['opus', 'PCMU']
      };

      const connectedRoom = await Video.connect(data.token, connectOptions);
      console.log('✅ התחבר לחדר קבוצתי:', connectedRoom.name, 'Type:', connectedRoom.type);

      setRoom(connectedRoom);
      updateParticipants(connectedRoom);

      // מאזינים לאירועים
      connectedRoom.on('participantConnected', (participant) => {
        console.log('🆕 משתתף חדש:', participant.identity);
        updateParticipants(connectedRoom);
        
        // הודעה שמישהו הצטרף
        if (dataTrackRef.current) {
          try {
            dataTrackRef.current.send(JSON.stringify({
              type: 'participant-joined',
              identity: participant.identity,
              timestamp: Date.now()
            }));
          } catch (e) {
            console.warn('שגיאה בשליחת הודעת הצטרפות:', e);
          }
        }
      });

      connectedRoom.on('participantDisconnected', (participant) => {
        console.log('👋 משתתף התנתק:', participant.identity);
        updateParticipants(connectedRoom);
        
        // הודעה שמישהו עזב
        if (dataTrackRef.current) {
          try {
            dataTrackRef.current.send(JSON.stringify({
              type: 'participant-left',
              identity: participant.identity,
              timestamp: Date.now()
            }));
          } catch (e) {
            console.warn('שגיאה בשליחת הודעת עזיבה:', e);
          }
        }
      });
      
      connectedRoom.on('dominantSpeakerChanged', p => {
        setDominantSpeakerSid(p ? p.sid : null);
      });

      connectedRoom.on('reconnecting', error => {
        console.warn('🔄 מתחבר מחדש...', error);
        setError('🔄 מתחבר מחדש...');
      });

      connectedRoom.on('reconnected', () => {
        console.log('✅ התחבר מחדש');
        setError('');
      });

      connectedRoom.on('disconnected', (room, error) => {
        console.warn('❌ התנתק מהחדר', error);
        handleRoomDisconnected();
      });

      setIsConnecting(false);
      return true;

    } catch (e) {
      console.error('💥 שגיאה בהצטרפות:', e);
      setError('לא ניתן להצטרף לחדר');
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

  function toggleVideo() {
    if (!room) return false;
    
    const videoPublications = Array.from(room.localParticipant.videoTracks.values());
    const publication = videoPublications.find(pub => pub.track && pub.track.name !== 'screen') || videoPublications[0];
    
    if (!publication?.track) return false;
    
    const track = publication.track;
    track.isEnabled ? track.disable() : track.enable();
    
    return track.isEnabled;
  }

  function toggleAudio() {
    if (!room) return false;
    
    const audioPublications = Array.from(room.localParticipant.audioTracks.values());
    const publication = audioPublications[0];
    
    if (!publication?.track) return false;
    
    const track = publication.track;
    track.isEnabled ? track.disable() : track.enable();
    
    return track.isEnabled;
  }

  return {
    room,
    participants,
    dominantSpeakerSid,
    isConnecting,
    error,
    myRole,
    dataTrackRef,
    joinRoom,
    leaveRoom,
    toggleVideo,
    toggleAudio,
    setError
  };
}