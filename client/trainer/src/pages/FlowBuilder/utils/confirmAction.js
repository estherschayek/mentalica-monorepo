import Swal from 'sweetalert2';

/**
 * Generic confirmation dialog
 * @returns {Promise<boolean>} true if confirmed
 */
export const confirmAction = async ({
    title,
    message,
    confirmText,
    cancelText,
    successMessage,
    showSuccess = true
}) => {
    const { isConfirmed } = await Swal.fire({
        title,
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: confirmText,
        cancelButtonText: cancelText
    });

    if (!isConfirmed) return false;

    if (showSuccess) {
        await Swal.fire({
            icon: 'success',
            title: successMessage,
            timer: 1200,
            showConfirmButton: false
        });
    }

    return true;
};

export const deleteWarning = async (title,text,confirm) => {
    await Swal.fire({
        icon: 'warning',
        title:title,
        text: text,
        confirmButtonText: confirm
    });
}; 
