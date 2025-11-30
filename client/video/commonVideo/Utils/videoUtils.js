 //Developer: חדוי אלבז
import Video, { LocalVideoTrack } from 'twilio-video';

// פונקציה ליצירת מסלולים מקומיים
export async function createLocalTracks() {
  try {
    const localTracks = await Video.createLocalTracks({ 
      audio: true, 
      video: { width: 640 } 
    });
    return localTracks.filter(t => t.kind === 'audio' || t.kind === 'video');
  } catch (e) {
    console.error('שגיאה ביצירת מסלולים מקומיים:', e);
    throw new Error('לא ניתן לגשת למצלמה/מיקרופון');
  }
}

// פונקציה לקבלת טוקן מהשרת
export async function getTokenFromServer(identity, roomName) {
  try {
    const res = await fetch(`/api/video/token?identity=${encodeURIComponent(identity)}&room=${encodeURIComponent(roomName)}`);
    
    if (!res.ok) {
      throw new Error(`שרת הטוקנים החזיר שגיאה: ${res.status}`);
    }
    
    const data = await res.json();
    console.log(data)
    if (!data.token) {
      throw new Error('לא התקבל טוקן תקין מהשרת');
    }
    
    return data;
  } catch (e) {
    console.error('שגיאה בקבלת טוקן:', e);
    throw new Error('לא ניתן להתחבר לשרת הטוקנים');
  }
}

// פונקציה להתחלת שיתוף מסך
export async function startScreenCapture() {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true
    });
    
    const screenTrack = new LocalVideoTrack(stream.getTracks()[0]);
    return screenTrack;
  } catch (e) {
    console.error('שגיאה בשיתוף מסך:', e);
    throw new Error('לא ניתן לשתף מסך. יתכן שהמשתמש ביטל את הפעולה');
  }
}

// פונקציה להפסקת שיתוף מסך
export function stopScreenCapture(screenTrack, room) {
  if (!screenTrack || !room) return;
  
  try {
    room.localParticipant.unpublishTrack(screenTrack);
    screenTrack.stop();
  } catch (e) {
    console.error('שגיאה בעצירת שיתוף מסך:', e);
  }
}

// פונקציה לניהול מצב מסלול (הפעלה/כיבוי)
export function toggleTrack(room, trackType) {
  if (!room) return false;
  
  const trackMap = trackType === 'video' ? 
    room.localParticipant.videoTracks : 
    room.localParticipant.audioTracks;
    
  const pub = Array.from(trackMap.values())[0];
  if (!pub) return false;
  
  const track = pub.track;
  if (track.isEnabled) {
    track.disable();
  } else {
    track.enable();
  }
  
  return track.isEnabled;
}

// פונקציה לניקוי כל המסלולים בעזיבת החדר
export function cleanupTracks(room) {
  if (!room) return;
  
  room.localParticipant.tracks.forEach(pub => {
    const track = pub.track;
    if (track?.stop) {
      track.stop();
    }
    pub.unpublish();
  });
}