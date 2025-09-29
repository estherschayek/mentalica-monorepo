// client/trainer/src/services/sweetAlertService.js
import Swal from 'sweetalert2';

class SweetAlertService {
  
  // אישור ביטול כלל
  async confirmCancel(message = 'האם אתה בטוח שאתה רוצה לבטל את השורה המסומנת?') {
    const result = await Swal.fire({
      title: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'כן',
      cancelButtonText: 'לא',
      reverseButtons: true
    });
    
    return result.isConfirmed;
  }

  // הודעת הצלחה
  success(title = 'השורה נשמרה בהצלחה', timer = 2000) {
    return Swal.fire({
      title,
      icon: 'success',
      timer,
      showConfirmButton: false
    });
  }

  // הודעת שגיאה
  error(title = 'שגיאה', text = 'אירעה שגיאה בלתי צפויה') {
    return Swal.fire({
      title,
      text,
      icon: 'error',
      confirmButtonText: 'הבנתי'
    });
  }

  // הודעת אזהרה
  warning(title = 'שגיאה', text, errors = []) {
    const message = errors.length > 0 ? errors.join('\n') : text;
    return Swal.fire({
      title,
      text: message,
      icon: 'warning',
      confirmButtonText: 'הבנתי'
    });
  }

  // הודעת ביטול מוצלחת
  cancelSuccess(message = 'הכלל נשמר במסד הנתונים עם סימון מבוטל') {
    return Swal.fire({
      title: 'הכלל בוטל!',
      text: message,
      icon: 'success',
      timer: 3000,
      showConfirmButton: false
    });
  }
}

export const sweetAlertService = new SweetAlertService();