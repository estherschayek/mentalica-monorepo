 //Developer: חדוי אלבז
import { useState, useRef } from 'react';

export function useGalleryRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const screenStreamRef = useRef(null);
  const audioContextRef = useRef(null);

  async function startRecording(room, participants) {
    if (!room) {
      console.error('אין room זמין להקלטה');
      return false;
    }

    try {
      console.log('🎬 מתחיל הקלטת מסך...');

      // 1️⃣ בקש הרשאה להקליט את המסך
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always', // הצג את הסמן
          displaySurface: 'browser', // מסך הדפדפן
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: false // לא צריך אודיו מהמסך
      });

      console.log('✅ קיבלנו הרשאה להקליט מסך');
      screenStreamRef.current = screenStream;

      // 2️⃣ איסוף כל האודיו מהשיחה
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const destination = audioContext.createMediaStreamDestination();

      let hasAudio = false;

      // אסוף את כל האודיו ממשתתפים
      participants.forEach(participant => {
        participant.audioTracks.forEach(publication => {
          if (publication.track) {
            try {
              console.log('🎤 מוסיף אודיו מ-', participant.identity);
              const source = audioContext.createMediaStreamSource(
                new MediaStream([publication.track.mediaStreamTrack])
              );
              source.connect(destination);
              hasAudio = true;
            } catch (e) {
              console.warn('⚠️ שגיאה באודיו:', e);
            }
          }
        });
      });

      if (!hasAudio) {
        console.warn('⚠️ לא נמצא אודיו בשיחה');
      }

      // 3️⃣ שילוב וידאו המסך + אודיו השיחה
      const combinedStream = new MediaStream([
        ...screenStream.getVideoTracks(),
        ...destination.stream.getAudioTracks()
      ]);

      console.log('✅ Stream משולב מוכן:', {
        video: combinedStream.getVideoTracks().length,
        audio: combinedStream.getAudioTracks().length
      });

      // 4️⃣ יצירת MediaRecorder
      const options = {
        mimeType: 'video/webm;codecs=vp8,opus',
        videoBitsPerSecond: 5000000 // 5 Mbps - איכות גבוהה
      };

      mediaRecorderRef.current = new MediaRecorder(combinedStream, options);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        console.log('✅ הקלטה הסתיימה');
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        chunksRef.current = [];
        
        // ניקוי
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach(track => track.stop());
          screenStreamRef.current = null;
        }
      };

      // 5️⃣ טיפול במקרה שהמשתמש לוחץ "הפסק שיתוף" מהדפדפן
      screenStream.getVideoTracks()[0].onended = () => {
        console.log('🛑 המשתמש עצר את שיתוף המסך');
        stopRecording();
      };

      mediaRecorderRef.current.start(1000);
      setIsRecording(true);
      setRecordingTime(0);

      // 6️⃣ טיימר
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      console.log('✅ הקלטת מסך התחילה!');
      return true;

    } catch (error) {
      console.error('❌ שגיאה בהתחלת הקלטה:', error);
      
      if (error.name === 'NotAllowedError') {
        console.log('❌ המשתמש ביטל את שיתוף המסך');
      }
      
      return false;
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current || !isRecording) return;

    console.log('⏹️ עוצר הקלטה...');

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }

    if (mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    setIsRecording(false);
  }

  function downloadRecording() {
    if (!recordedBlob) return;

    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `screen-recording_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`;
    
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);

    console.log('✅ הקלטת מסך הורדה');
  }

  function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  return {
    isRecording,
    recordingTime,
    recordedBlob,
    startRecording,
    stopRecording,
    downloadRecording,
    formatTime
  };
}