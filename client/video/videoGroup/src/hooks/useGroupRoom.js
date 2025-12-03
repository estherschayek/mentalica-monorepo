import { useState, useRef, useCallback, useEffect } from 'react';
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
  const [moderatorSid, setModeratorSid] = useState(null);
  
  const dataTrackRef = useRef(null);
  const timersRef = useRef({});
  const screenTrackRef = useRef(null);
  const participantsMapRef = useRef(new Map());

  const TOTAL_TIME = 3600; // 60 דקות
  const MODERATOR_PERCENTAGE = 0.1;

  // ← פונקציה חדשה: חישוב וזריעת זמנים (רק למנחה!)
  const calculateAndBroadcastTimeAllocations = useCallback((currentRoom, currentModeratorSid) => {
    if (!currentRoom || !currentModeratorSid) return;

    const allParticipants = [currentRoom.localParticipant, ...Array.from(currentRoom.participants.values())];
    
    console.log('🧮 המנחה מחשב זמנים עבור:', allParticipants.map(p => p.identity));
    
    // ספור רק משתתפים (ללא מנחה!)
    const participantsOnly = allParticipants.filter(p => p.sid !== currentModeratorSid);
    const participantCount = participantsOnly.length;
    
    const moderatorTime = Math.floor(TOTAL_TIME * MODERATOR_PERCENTAGE); // 360 שניות = 6 דקות
    const participantTime = participantCount > 0 
      ? Math.floor((TOTAL_TIME * (1 - MODERATOR_PERCENTAGE)) / participantCount) 
      : TOTAL_TIME;

    console.log(`📊 חישוב זמנים:
      - סה"כ אנשים: ${allParticipants.length}
      - מנחה SID: ${currentModeratorSid}
      - משתתפים בלבד: ${participantsOnly.map(p => p.identity).join(', ')}
      - מספר משתתפים (ללא מנחה): ${participantCount}
      - זמן למנחה: ${moderatorTime}s = ${(moderatorTime/60).toFixed(1)} דקות
      - זמן למשתתף: ${participantTime}s = ${(participantTime/60).toFixed(1)} דקות
    `);

    const allocations = {};
    allParticipants.forEach(p => {
      if (p.sid === currentModeratorSid) {
        allocations[p.sid] = moderatorTime; // מנחה 10%
        console.log(`  ✅ ${p.identity} (מנחה) = ${moderatorTime}s`);
      } else {
        allocations[p.sid] = participantTime; // משתתפים 90%
        console.log(`  ✅ ${p.identity} (משתתף) = ${participantTime}s`);
      }
    });
    
    // עדכון מקומי
    setTimeAllocations(allocations);
    
    // שידור לכולם!
    if (dataTrackRef.current) {
      console.log('📡 משדר timeAllocations לכל החדר:', allocations);
      dataTrackRef.current.send(JSON.stringify({
        type: 'timeAllocations',
        allocations: allocations
      }));
    }
  }, [TOTAL_TIME, MODERATOR_PERCENTAGE]);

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
        dominantSpeaker: false,
        preferredVideoCodecs: ['VP8', 'H264'],
        maxAudioBitrate: 16000
      });

      console.log('✅ התחברנו לחדר:', connectedRoom.name);

      setRoom(connectedRoom);
      updateParticipants(connectedRoom);

      let currentModeratorSid = null;
      
      // אם אני מנחה
      if (role === 'moderator') {
        currentModeratorSid = connectedRoom.localParticipant.sid;
        setModeratorSid(currentModeratorSid);
        
        console.log('⭐ אני המנחה! SID:', currentModeratorSid);
        
        // שידור moderatorInfo
        let broadcastCount = 0;
        const maxBroadcasts = 10;
        
        const broadcastInterval = setInterval(() => {
          if (dataTrackRef.current && broadcastCount < maxBroadcasts) {
            console.log(`📢 משדר moderatorInfo (ניסיון ${broadcastCount + 1}/${maxBroadcasts}):`, currentModeratorSid);
            dataTrackRef.current.send(JSON.stringify({
              type: 'moderatorInfo',
              moderatorSid: currentModeratorSid
            }));
            broadcastCount++;
          } else {
            clearInterval(broadcastInterval);
          }
        }, 500);
        
        // המתן קצת ואז חשב וזרע זמנים
        setTimeout(() => {
          calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
        }, 1500);
      } else {
        // אני משתתף - השתק את עצמי!
        console.log('👤 אני משתתף - משתיק את עצמי...');
        
        // השתק audio
        connectedRoom.localParticipant.audioTracks.forEach(publication => {
          if (publication.track) {
            publication.track.disable();
            console.log('🔇 השתקתי את המיקרופון שלי');
          }
        });
        
        // שלח בקשה למידע על מנחה
        setTimeout(() => {
          if (dataTrackRef.current) {
            dataTrackRef.current.send(JSON.stringify({
              type: 'requestModeratorInfo'
            }));
            console.log('📡 שלחתי בקשה למידע על מנחה');
          }
        }, 1000);
      }

      // האזנה ל-data messages
      connectedRoom.participants.forEach(participant => {
        participant.dataTracks.forEach(publication => {
          if (publication.track) {
            publication.track.on('message', data => {
              try {
                const message = JSON.parse(data);
                
                if (message.type === 'moderatorInfo') {
                  console.log('📢 קיבלתי מידע על מנחה:', message.moderatorSid);
                  setModeratorSid(prevSid => {
                    if (prevSid === message.moderatorSid) {
                      console.log('⏭️ moderatorSid זהה, מדלג על עדכון');
                      return prevSid;
                    }
                    console.log('✅ מעדכן moderatorSid ל:', message.moderatorSid);
                    return message.moderatorSid;
                  });
                }
                
                // ← חדש! האזנה ל-enableAudio
                if (message.type === 'enableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🎤 המנחה ביקש שאפעיל מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.enable();
                      console.log('✅ הפעלתי מיקרופון');
                    }
                  });
                }
                
                // ← חדש! האזנה ל-disableAudio
                if (message.type === 'disableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🔇 המנחה ביקש שאשתיק מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.disable();
                      console.log('✅ השתקתי מיקרופון');
                    }
                  });
                }
                
                if (message.type === 'requestModeratorInfo' && currentModeratorSid) {
                  console.log('📡 קיבלתי בקשה למידע על מנחה - משיב...');
                  setTimeout(() => {
                    if (dataTrackRef.current) {
                      dataTrackRef.current.send(JSON.stringify({
                        type: 'moderatorInfo',
                        moderatorSid: currentModeratorSid
                      }));
                      
                      // גם שלח את ה-timeAllocations!
                      calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
                    }
                  }, 200);
                }
              } catch (e) {
                console.error('שגיאה בפענוח הודעת data:', e);
              }
            });
          }
        });
        
        participant.on('trackSubscribed', track => {
          if (track.kind === 'data') {
            track.on('message', data => {
              try {
                const message = JSON.parse(data);
                
                if (message.type === 'moderatorInfo') {
                  console.log('📢 קיבלתי מידע על מנחה:', message.moderatorSid);
                  setModeratorSid(prevSid => {
                    if (prevSid === message.moderatorSid) {
                      console.log('⏭️ moderatorSid זהה, מדלג על עדכון');
                      return prevSid;
                    }
                    console.log('✅ מעדכן moderatorSid ל:', message.moderatorSid);
                    return message.moderatorSid;
                  });
                }
                
                // ← חדש! האזנה ל-enableAudio
                if (message.type === 'enableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🎤 המנחה ביקש שאפעיל מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.enable();
                      console.log('✅ הפעלתי מיקרופון');
                    }
                  });
                }
                
                // ← חדש! האזנה ל-disableAudio
                if (message.type === 'disableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🔇 המנחה ביקש שאשתיק מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.disable();
                      console.log('✅ השתקתי מיקרופון');
                    }
                  });
                }
                
                if (message.type === 'requestModeratorInfo' && currentModeratorSid) {
                  console.log('📡 קיבלתי בקשה למידע על מנחה - משיב...');
                  setTimeout(() => {
                    if (dataTrackRef.current) {
                      dataTrackRef.current.send(JSON.stringify({
                        type: 'moderatorInfo',
                        moderatorSid: currentModeratorSid
                      }));
                      
                      // גם שלח את ה-timeAllocations!
                      calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
                    }
                  }, 200);
                }
              } catch (e) {
                console.error('שגיאה בפענוח הודעת data:', e);
              }
            });
          }
        });
      });

      // מאזינים לאירועים
      connectedRoom.on('participantConnected', (p) => {
        console.log('🆕 משתתף התחבר:', p.identity);
        updateParticipants(connectedRoom);
        
        // אם אני מנחה - שדר moderatorInfo + timeAllocations
        if (currentModeratorSid && dataTrackRef.current) {
          console.log('📢 משתתף חדש הצטרף - משדר moderatorInfo + timeAllocations');
          
          // שידור moderatorInfo מיידי
          dataTrackRef.current.send(JSON.stringify({
            type: 'moderatorInfo',
            moderatorSid: currentModeratorSid
          }));
          
          // שידור timeAllocations מרובה עם delay!
          let timeAllocationsSent = 0;
          const sendTimeAllocations = () => {
            if (timeAllocationsSent < 8) {
              console.log(`📡 שולח timeAllocations (ניסיון ${timeAllocationsSent + 1}/8)`);
              calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
              timeAllocationsSent++;
              setTimeout(sendTimeAllocations, 500);
            }
          };
          
          // התחל לשלוח אחרי 500ms
          setTimeout(sendTimeAllocations, 500);
          
          // שידורים נוספים של moderatorInfo
          let retryCount = 0;
          const retryInterval = setInterval(() => {
            if (retryCount < 6 && dataTrackRef.current) {
              dataTrackRef.current.send(JSON.stringify({
                type: 'moderatorInfo',
                moderatorSid: currentModeratorSid
              }));
              retryCount++;
            } else {
              clearInterval(retryInterval);
            }
          }, 500);
        }
        
        // האזן ל-data tracks של המשתתף החדש
        p.on('trackSubscribed', track => {
          if (track.kind === 'data') {
            track.on('message', data => {
              try {
                const message = JSON.parse(data);
                
                if (message.type === 'moderatorInfo') {
                  console.log('📢 קיבלתי מידע על מנחה:', message.moderatorSid);
                  setModeratorSid(prevSid => {
                    if (prevSid === message.moderatorSid) {
                      console.log('⏭️ moderatorSid זהה, מדלג על עדכון');
                      return prevSid;
                    }
                    console.log('✅ מעדכן moderatorSid ל:', message.moderatorSid);
                    return message.moderatorSid;
                  });
                }
                
                // ← חדש! האזנה ל-enableAudio
                if (message.type === 'enableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🎤 המנחה ביקש שאפעיל מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.enable();
                      console.log('✅ הפעלתי מיקרופון');
                    }
                  });
                }
                
                // ← חדש! האזנה ל-disableAudio
                if (message.type === 'disableAudio' && message.participantSid === connectedRoom.localParticipant.sid) {
                  console.log('🔇 המנחה ביקש שאשתיק מיקרופון');
                  connectedRoom.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                      publication.track.disable();
                      console.log('✅ השתקתי מיקרופון');
                    }
                  });
                }
                
                if (message.type === 'requestModeratorInfo' && currentModeratorSid) {
                  console.log('📡 משתתף חדש שואל מי המנחה - משיב...');
                  setTimeout(() => {
                    if (dataTrackRef.current) {
                      dataTrackRef.current.send(JSON.stringify({
                        type: 'moderatorInfo',
                        moderatorSid: currentModeratorSid
                      }));
                      
                      // גם שלח את ה-timeAllocations!
                      calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
                    }
                  }, 200);
                }
              } catch (e) {
                console.error('שגיאה בפענוח הודעת data:', e);
              }
            });
          }
        });
      });

      connectedRoom.on('participantDisconnected', (p) => {
        console.log('👋 משתתף התנתק:', p.identity);
        
        // נקה את הטיימר של המשתתף שהתנתק
        if (timersRef.current[p.sid]) {
          clearInterval(timersRef.current[p.sid]);
          delete timersRef.current[p.sid];
        }
        
        // אם המשתתף שהתנתק היה הדובר הנוכחי
        if (currentSpeaker === p.sid) {
          setCurrentSpeaker(null);
        }
        
        updateParticipants(connectedRoom);
        
        // אם אני מנחה - חשב מחדש וזרע זמנים!
        if (currentModeratorSid && dataTrackRef.current) {
          console.log('🔄 משתתף התנתק - מחשב זמנים מחדש');
          setTimeout(() => {
            calculateAndBroadcastTimeAllocations(connectedRoom, currentModeratorSid);
          }, 500);
        }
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
    // נקה את כל הטיימרים!
    Object.keys(timersRef.current).forEach(sid => {
      clearInterval(timersRef.current[sid]);
      delete timersRef.current[sid];
    });
    
    setRoom(null);
    setParticipants([]);
    participantsMapRef.current.clear();
    setCurrentSpeaker(null);
    setModeratorSid(null);
  }

  function startSpeaking(participantSid) {
    setCurrentSpeaker(participantSid);
    
    if (dataTrackRef.current) {
      // שידור speakerChange
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: participantSid
      }));
      
      // ← חדש! שידור enableAudio
      dataTrackRef.current.send(JSON.stringify({
        type: 'enableAudio',
        participantSid: participantSid
      }));
      console.log('📢 שלחתי enableAudio ל:', participantSid);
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
    
    const previousSpeaker = currentSpeaker;
    setCurrentSpeaker(null);

    if (dataTrackRef.current) {
      // שידור speakerChange
      dataTrackRef.current.send(JSON.stringify({
        type: 'speakerChange',
        speakerSid: null
      }));
      
      // ← חדש! שידור disableAudio
      if (previousSpeaker) {
        dataTrackRef.current.send(JSON.stringify({
          type: 'disableAudio',
          participantSid: previousSpeaker
        }));
        console.log('📢 שלחתי disableAudio ל:', previousSpeaker);
      }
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
    moderatorSid,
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