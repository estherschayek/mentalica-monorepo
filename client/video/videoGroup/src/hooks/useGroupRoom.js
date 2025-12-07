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
  const [moderatorSid, setModeratorSid] = useState(null);
  const [raisedHands, setRaisedHands] = useState({});

  const dataTrackRef = useRef(null);
  const timersRef = useRef({});
  const screenTrackRef = useRef(null);
  const participantsMapRef = useRef(new Map());

  const TOTAL_TIME = 3600;
  const MODERATOR_PERCENTAGE = 0.1;

  // ===== חישוב וזריעת זמנים ראשוני =====
  const calculateAndBroadcastTimeAllocations = useCallback((currentRoom, currentModeratorSid) => {
    if (!currentRoom || !currentModeratorSid) return;

    const allParticipants = [
      currentRoom.localParticipant,
      ...Array.from(currentRoom.participants.values())
    ];

    const participantsOnly = allParticipants.filter(p => p.sid !== currentModeratorSid);
    const participantCount = participantsOnly.length;

    const moderatorTime = Math.floor(TOTAL_TIME * MODERATOR_PERCENTAGE);
    const participantTime = participantCount > 0
      ? Math.floor((TOTAL_TIME * (1 - MODERATOR_PERCENTAGE)) / participantCount)
      : TOTAL_TIME;

    console.log(`📊 חישוב זמנים: מנחה=${moderatorTime}s, משתתפים=${participantTime}s`);

    const allocations = {};
    allParticipants.forEach(p => {
      allocations[p.sid] = (p.sid === currentModeratorSid) ? moderatorTime : participantTime;
    });

    setTimeAllocations(allocations);

    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'timeAllocations',
        allocations
      }));
    }
  }, []);

  // ===== עדכון רשימת משתתפים =====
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
      console.log('🔄 עדכון משתתפים');
      participantsMapRef.current.clear();
      newParticipants.forEach(p => participantsMapRef.current.set(p.sid, p));
      setParticipants(newParticipants);
    }
  }, []);

  // ===== ניקוי כל הטיימרים בצד המקומי =====
  function clearAllLocalTimers() {
    Object.keys(timersRef.current).forEach(sid => {
      clearInterval(timersRef.current[sid]);
      delete timersRef.current[sid];
    });
  }

  // ===== טיפול בהודעות data =====
  function handleDataMessage(data, connectedRoom, currentModeratorSid) {
    try {
      const message = JSON.parse(data);

      // moderatorInfo
      if (message.type === 'moderatorInfo') {
        setModeratorSid(prevSid => {
          if (prevSid === message.moderatorSid) return prevSid;
          console.log('✅ מעדכן moderatorSid');
          return message.moderatorSid;
        });
      }

      // enableAudio
      if (message.type === 'enableAudio' &&
          message.participantSid === connectedRoom.localParticipant.sid) {
        console.log('🎤 המנחה ביקש שאפעיל מיקרופון');
        connectedRoom.localParticipant.audioTracks.forEach(pub => {
          if (pub.track) pub.track.enable();
        });
      }

      // disableAudio
      if (message.type === 'disableAudio' &&
          message.participantSid === connectedRoom.localParticipant.sid) {
        console.log('🔇 המנחה ביקש שאשתיק מיקרופון');
        connectedRoom.localParticipant.audioTracks.forEach(pub => {
          if (pub.track) pub.track.disable();
        });
      }

      // 🔊 שינוי דובר – כל המשתתפים (לא המנחה) מריצים טיימר מקומי
      if (message.type === 'speakerChange') {
        const newSpeakerSid = message.speakerSid || null;
        setCurrentSpeaker(newSpeakerSid);

        // המנחה כבר מריץ טיימר מקומי דרך startSpeaking – לא עושים פה כלום
        if (userRole === 'moderator') {
          return;
        }

        // עצירת כל טיימר קיים בצד המשתתף
        clearAllLocalTimers();

        // אם אין דובר כרגע – נגמר
        if (!newSpeakerSid) {
          return;
        }

        const sid = newSpeakerSid;

        timersRef.current[sid] = setInterval(() => {
          // זמן דיבור ↑
          setSpeakingTimes(prev => ({
            ...prev,
            [sid]: (prev[sid] || 0) + 1
          }));

          // יתרה ↓ (גם מתחת ל-0!)
          setTimeAllocations(prev => {
            const current = prev[sid] ?? 0;
            return {
              ...prev,
              [sid]: current - 1
            };
          });
        }, 1000);

        return;
      }

      // העברת זמן – כל החדר מעדכן
      if (message.type === 'timeTransfer') {
        const { fromSid, toSid, amount } = message;
        setTimeAllocations(prev => ({
          ...prev,
          [fromSid]: Math.max(0, (prev[fromSid] ?? 0) - amount),
          [toSid]: (prev[toSid] ?? 0) + amount
        }));
      }

      // סנכרון מלא של הקצאת זמנים מהמנחה לכל החדר
      if (message.type === 'timeAllocations') {
        console.log('✅ useGroupRoom מקבל timeAllocations:', message.allocations);
        setTimeAllocations(message.allocations || {});
      }

      // raiseHand
      if (message.type === 'raiseHand') {
        console.log('🙋 מישהו הצביע:', message.participantSid);

        // צליל רק אצל אחרים
        if (connectedRoom && message.participantSid !== connectedRoom.localParticipant.sid) {
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZjTkIGGS57OihUhELTKXh8bllHAU2jdXxzn0vBSh+zPLaizsIGGi98OujUxEJS6Th8blnHwU1i9Tw0IIyBCh/zfPajDwIG2m98OykUhEJSqPg8L1qIAU1i9Tw0IIyBCl+zfPaizsIGmi88OykUhEJSqPf8LxqIQU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8LxqIQU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISqPf8L1pIAU2jtPvz4EwBCl+zfPajDsIF2e78OykUhEISaPf8L1pIAU=');
            audio.volume = 0.35;
            audio.play().catch(err => console.log('לא ניתן להשמיע צליל:', err));
          } catch (e) {
            console.log('שגיאה בהשמעת צליל');
          }
        }

        setRaisedHands(prev => ({ ...prev, [message.participantSid]: true }));
      }

      // lowerHand
      if (message.type === 'lowerHand') {
        console.log('👋 מישהו הוריד יד:', message.participantSid);
        setRaisedHands(prev => {
          const newHands = { ...prev };
          delete newHands[message.participantSid];
          return newHands;
        });
      }

      // requestModeratorInfo
      if (message.type === 'requestModeratorInfo' && currentModeratorSid) {
        setTimeout(() => {
          if (dataTrackRef.current) {
            dataTrackRef.current.send(JSON.stringify({
              type: 'moderatorInfo',
              moderatorSid: currentModeratorSid
            }));
            calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
          }
        }, 200);
      }
      
      // ← חדש! משתתף השתיק את עצמו - המנחה צריך לעצור אותו
      if (message.type === 'participantSelfMuted' && userRole === 'moderator') {
        console.log('🔇 משתתף השתיק את עצמו:', message.participantSid);
        // עצור את המשתתף
        if (currentSpeaker === message.participantSid) {
          console.log('⏹️ עוצר את המשתתף שהשתיק את עצמו');
          clearAllLocalTimers();
          setCurrentSpeaker(null);
          
          // שלח הודעה לכל החדר
          if (dataTrackRef.current) {
            dataTrackRef.current.send(JSON.stringify({
              type: 'speakerChange',
              speakerSid: null
            }));
          }
        }
      }
    } catch (e) {
      console.error('שגיאה בפענוח הודעת data:', e);
    }
  }

  // ===== הצטרפות לחדר =====
  async function joinRoom(roomName, identity, role) {
    roomName = roomName.trim();
    identity = identity.trim();

    console.log('🎯 מתחיל הצטרפות לחדר קבוצתי...');

    if (!roomName || !identity) {
      setError('נא להזין שם חדר ושם משתמש');
      return false;
    }

    setIsConnecting(true);
    setError('');
    setUserRole(role);

    try {
      // יצירת DataTrack
      if (!dataTrackRef.current) {
        dataTrackRef.current = new LocalDataTrack();
      }

      // יצירת מסלולים מקומיים
      let localTracks = [];
      try {
        localTracks = await Video.createLocalTracks({
          audio: true,
          video: { width: 640, height: 480 }
        });
      } catch (e) {
        console.warn('⚠️ לא ניתן ליצור מסלולים:', e.name);
        if (e.name === 'NotReadableError') {
          setError('⚠️ המצלמה או המיקרופון תפוסים');
        }

        const tracks = [];
        try {
          tracks.push(await Video.createLocalVideoTrack({ width: 640, height: 480 }));
        } catch { }
        try {
          tracks.push(await Video.createLocalAudioTrack());
        } catch { }
        localTracks = tracks;
      }

      const validTracks = localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
      validTracks.push(dataTrackRef.current);

      // קבלת טוקן
      const tokenUrl = `/api/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}&role=${role}`;
      const res = await fetch(tokenUrl);
      if (!res.ok) throw new Error(`שגיאת שרת: ${res.status}`);
      const data = await res.json();

      // התחברות
      const connectedRoom = await Video.connect(data.token, {
        name: roomName,
        tracks: validTracks,
        dominantSpeaker: false,
        preferredVideoCodecs: ['VP8', 'H264'],
        maxAudioBitrate: 16000
      });

      console.log('✅ התחברנו לחדר:', connectedRoom.name);

      setRoom(connectedRoom);
      updateParticipants(connectedRoom);

      let currentModeratorSid = null;

      // מנחה
      if (role === 'moderator') {
        currentModeratorSid = connectedRoom.localParticipant.sid;
        setModeratorSid(currentModeratorSid);

        console.log('⭐ אני המנחה!');

        // שידור moderatorInfo
        let broadcastCount = 0;
        const broadcastInterval = setInterval(() => {
          if (dataTrackRef.current && broadcastCount < 10) {
            dataTrackRef.current.send(JSON.stringify({
              type: 'moderatorInfo',
              moderatorSid: currentModeratorSid
            }));
            broadcastCount++;
          } else {
            clearInterval(broadcastInterval);
          }
        }, 500);

        // חישוב זמנים ראשוני
        setTimeout(() => {
          calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
        }, 1500);
      } else {
        // משתתף – משתיק את עצמו ומבקש מידע על המנחה
        console.log('👤 אני משתתף - משתיק את עצמי');
        connectedRoom.localParticipant.audioTracks.forEach(pub => {
          if (pub.track) {
            pub.track.disable();
          }
        });

        setTimeout(() => {
          if (dataTrackRef.current) {
            dataTrackRef.current.send(JSON.stringify({
              type: 'requestModeratorInfo'
            }));
          }
        }, 1000);
      }

      // האזנה ל-data messages – משתתפים קיימים
      connectedRoom.participants.forEach(participant => {
        participant.dataTracks.forEach(publication => {
          if (publication.track) {
            publication.track.on('message', data =>
              handleDataMessage(data, connectedRoom, currentModeratorSid)
            );
          }
        });

        participant.on('trackSubscribed', track => {
          if (track.kind === 'data') {
            track.on('message', data =>
              handleDataMessage(data, connectedRoom, currentModeratorSid)
            );
          }
        });
      });

      // משתתף חדש מצטרף
      connectedRoom.on('participantConnected', (p) => {
        console.log('🆕 משתתף התחבר:', p.identity);
        updateParticipants(connectedRoom);

        if (currentModeratorSid && dataTrackRef.current) {
          // ← שידורים מרובים של moderatorInfo!
          let moderatorBroadcastCount = 0;
          const broadcastModeratorInfo = setInterval(() => {
            if (moderatorBroadcastCount < 10 && dataTrackRef.current) {
              dataTrackRef.current.send(JSON.stringify({
                type: 'moderatorInfo',
                moderatorSid: currentModeratorSid
              }));
              moderatorBroadcastCount++;
              console.log(`📡 שידור moderatorInfo #${moderatorBroadcastCount} למשתתף חדש`);
            } else {
              clearInterval(broadcastModeratorInfo);
            }
          }, 300);

          // כמה שידורים של timeAllocations
          let timeAllocationsSent = 0;
          const sendTimeAllocations = () => {
            if (timeAllocationsSent < 8) {
              calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
              timeAllocationsSent++;
              setTimeout(sendTimeAllocations, 500);
            }
          };
          setTimeout(sendTimeAllocations, 500);
        }

        p.on('trackSubscribed', track => {
          if (track.kind === 'data') {
            track.on('message', data =>
              handleDataMessage(data, connectedRoom, currentModeratorSid)
            );
          }
        });
      });

      // משתתף מתנתק
      connectedRoom.on('participantDisconnected', (p) => {
        console.log('👋 משתתף התנתק:', p.identity);

        if (timersRef.current[p.sid]) {
          clearInterval(timersRef.current[p.sid]);
          delete timersRef.current[p.sid];
        }

        if (currentSpeaker === p.sid) {
          setCurrentSpeaker(null);
        }

        updateParticipants(connectedRoom);

        if (currentModeratorSid && dataTrackRef.current) {
          setTimeout(() => {
            calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
          }, 500);
        }
      });

      connectedRoom.on('disconnected', () => {
        console.warn('❌ התנתקנו מהחדר');
        handleRoomDisconnected();
      });

      setIsConnecting(false);
      return true;

    } catch (e) {
      console.error('❌ שגיאה בהצטרפות:', e);
      setError('לא ניתן להצטרף לחדר');
      setIsConnecting(false);
      return false;
    }
  }

  function handleRoomDisconnected() {
    clearAllLocalTimers();
    setRoom(null);
    setParticipants([]);
    participantsMapRef.current.clear();
    setCurrentSpeaker(null);
    setModeratorSid(null);
  }

  // ===== התחלת דיבור (מנחה בלבד) =====
  function startSpeaking(participantSid) {
    // עצור טיימרים קודמים אצל המנחה
    clearAllLocalTimers();

    setCurrentSpeaker(participantSid);

    // טיימר מקומי אצל המנחה
    timersRef.current[participantSid] = setInterval(() => {
      setSpeakingTimes(prev => ({
        ...prev,
        [participantSid]: (prev[participantSid] || 0) + 1
      }));

      setTimeAllocations(prev => {
        const current = prev[participantSid] ?? 0;
        const newTime = current - 1; // ← ימשיך לרדת גם מתחת ל-0!
        
        // ← אם הגענו ל-30- שניות, עצור אוטומטית ושתק!
        if (newTime <= -30) {
          console.log('⏰ הזמן נגמר! עוצר ומשתיק אוטומטית את:', participantSid);
          
          // עצור את הדיבור
          setTimeout(() => {
            clearAllLocalTimers();
            setCurrentSpeaker(null);
            
            // שלח הודעות עצירה ושתיקה לכל החדר!
            if (dataTrackRef.current) {
              dataTrackRef.current.send(JSON.stringify({
                type: 'speakerChange',
                speakerSid: null
              }));
              
              dataTrackRef.current.send(JSON.stringify({
                type: 'disableAudio',
                participantSid: participantSid
              }));
            }
          }, 100);
        }
        
        return {
          ...prev,
          [participantSid]: newTime
        };
      });
    }, 1000);

    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: participantSid
      }));

      dataTrackRef.current.send(JSON.stringify({
        type: 'enableAudio',
        participantSid
      }));
    }
  }

  function stopSpeaking() {
    clearAllLocalTimers();

    const previousSpeaker = currentSpeaker;
    setCurrentSpeaker(null);

    if (dataTrackRef.current) {
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: null
      }));

      if (previousSpeaker) {
        dataTrackRef.current.send(JSON.stringify({
          type: 'disableAudio',
          participantSid: previousSpeaker
        }));
      }
    }
  }

  function transferTime(fromSid, toSid, amount = 60) {
    setTimeAllocations(prev => ({
      ...prev,
      [fromSid]: Math.max(0, (prev[fromSid] ?? 0) - amount),
      [toSid]: (prev[toSid] ?? 0) + amount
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

  // ===== שיתוף מסך / וידאו / אודיו =====
  async function startScreenShare() {
    if (!room) return false;

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      const screenTrack = new Video.LocalVideoTrack(stream.getTracks()[0], {
        name: 'screen'
      });

      screenTrackRef.current = screenTrack;
      await room.localParticipant.publishTrack(screenTrack);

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
    
    // ← חדש! אם משתתף משתיק את עצמו בזמן שהוא מדבר, שלח הודעה למנחה!
    if (track.isEnabled && userRole === 'participant' && currentSpeaker === room.localParticipant.sid) {
      console.log('🔇 משתתף משתיק את עצמו - שולח הודעה למנחה');
      if (dataTrackRef.current) {
        dataTrackRef.current.send(JSON.stringify({
          type: 'participantSelfMuted',
          participantSid: room.localParticipant.sid
        }));
      }
    }
    
    if (track.isEnabled) {
      track.disable();
    } else {
      track.enable();
    }

    return track.isEnabled;
  }

  function toggleRaiseHand() {
    if (!room || !dataTrackRef.current) return;

    const mySid = room.localParticipant.sid;
    const isRaised = raisedHands[mySid];

    if (isRaised) {
      console.log('👋 מוריד יד');
      dataTrackRef.current.send(JSON.stringify({
        type: 'lowerHand',
        participantSid: mySid
      }));
      setRaisedHands(prev => {
        const newHands = { ...prev };
        delete newHands[mySid];
        return newHands;
      });
    } else {
      console.log('🙋 מצביע!');
      dataTrackRef.current.send(JSON.stringify({
        type: 'raiseHand',
        participantSid: mySid
      }));
      setRaisedHands(prev => ({
        ...prev,
        [mySid]: true
      }));
    }
  }

  function leaveRoom() {
    if (room) {
      clearAllLocalTimers();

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
    moderatorSid,
    raisedHands,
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
    toggleRaiseHand,
    leaveRoom,
    setError,
    setCurrentSpeaker,
    setTimeAllocations
  };
}