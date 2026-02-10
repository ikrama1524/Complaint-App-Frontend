import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const toastConfig = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
};

export const showSuccess = (message) => {
    toast.success(message, {
        ...toastConfig,
        style: { backgroundColor: '#10B981', color: '#ffffff' } // Tailwind green-500
    });
};

export const showError = (message) => {
    toast.error(message, {
        ...toastConfig,
        style: { backgroundColor: '#EF4444', color: '#ffffff' } // Tailwind red-500
    });
};

export const showInfo = (message) => {
    toast.info(message, {
        ...toastConfig,
        style: { backgroundColor: '#3B82F6', color: '#ffffff' } // Tailwind blue-500
    });
};

export const showWarning = (message) => {
    toast.warning(message, {
        ...toastConfig,
        style: { backgroundColor: '#F59E0B', color: '#ffffff' } // Tailwind yellow-500
    });
};
