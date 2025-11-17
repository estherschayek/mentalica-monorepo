// פונקציות עזר לטיפול בצ'אט ואמוג'י
//  @author chedvielbaz

export function sendMessage(dataTrack, text, from) {
  if (!dataTrack || !text?.trim()) return false;
  
  try {
    const payload = { 
      type: 'chat', 
      text: text.trim(), 
      from: from || 'משתתף',
      timestamp: Date.now()
    };
    dataTrack.send(JSON.stringify(payload));
    return true;
  } catch (e) {
    console.error('שגיאה בשליחת הודעה:', e);
    return false;
  }
}

export function sendEmoji(dataTrack, emojiChar) {
  if (!dataTrack || !emojiChar) return false;
  
  try {
    const payload = { 
      type: 'emoji', 
      emoji: emojiChar,
      timestamp: Date.now()
    };
    dataTrack.send(JSON.stringify(payload));
    return true;
  } catch (e) {
    console.error('שגיאה בשליחת אמוג\'י:', e);
    return false;
  }
}

// פונקציה ליצירת קישור הזמנה
export function createInviteLink(roomName) {
  if (!roomName) return null;
  
  const currentUrl = new URL(window.location.href);
  
  currentUrl.searchParams.set('room', roomName);
  
  return currentUrl.toString();
}
// פונקציה להעתקת טקסט ללוח
export function copyToClipboard(text) {
  if (!navigator.clipboard) {
    // fallback למכשירים ישנים יותר
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    return true;
  }
  
  return navigator.clipboard.writeText(text)
    .then(() => true)
    .catch(() => false);
}

// פונקציה לפירמוט זמן להודעות
export function formatMessageTime(timestamp) {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}