
// יצירת חדר קבוצתי
export async function createGroupRoom(roomName, maxParticipants = 12) {
  try {
    const res = await fetch('/api/video/group/rooms/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        roomName, 
        maxParticipants 
      })
    });

    if (!res.ok) {
      throw new Error(`Failed to create room: ${res.status}`);
    }

    const data = await res.json();
    console.log(data.room.existed ? '📌 חדר קיים' : '🆕 חדר נוצר:', data.room);
    
    return data.room;
  } catch (error) {
    console.error('❌ שגיאה ביצירת חדר:', error);
    throw error;
  }
}

// קבלת מידע על חדר
export async function getRoomInfo(roomName) {
  try {
    const res = await fetch(`/api/video/group/rooms/${encodeURIComponent(roomName)}`);

    if (!res.ok) {
      if (res.status === 404) {
        return null; // חדר לא קיים
      }
      throw new Error(`Failed to get room: ${res.status}`);
    }

    const data = await res.json();
    return data.room;
  } catch (error) {
    console.error('❌ שגיאה בשליפת חדר:', error);
    throw error;
  }
}

// קבלת רשימת משתתפים
export async function getRoomParticipants(roomName) {
  try {
    const res = await fetch(`/api/video/group/rooms/${encodeURIComponent(roomName)}/participants`);

    if (!res.ok) {
      throw new Error(`Failed to get participants: ${res.status}`);
    }

    const data = await res.json();
    return data.participants;
  } catch (error) {
    console.error('❌ שגיאה בשליפת משתתפים:', error);
    throw error;
  }
}

// סגירת חדר
export async function closeRoom(roomName) {
  try {
    const res = await fetch(`/api/video/group/rooms/${encodeURIComponent(roomName)}/close`, {
      method: 'POST'
    });

    if (!res.ok) {
      throw new Error(`Failed to close room: ${res.status}`);
    }

    const data = await res.json();
    console.log('✅ חדר נסגר:', data.room);
    return data.room;
  } catch (error) {
    console.error('❌ שגיאה בסגירת חדר:', error);
    throw error;
  }
}
