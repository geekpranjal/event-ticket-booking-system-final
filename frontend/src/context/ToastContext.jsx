import { useCallback, useState } from "react";
import { ToastContext } from "./useToast";

let nextToastId = 1;

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback(
        (message, type = "info", durationMs = 4000) => {
            const id = nextToastId++;
            setToasts((prev) => [...prev, { id, message, type }]);

            if (durationMs > 0) {
                setTimeout(() => {
                    setToasts((prev) => prev.filter((t) => t.id !== id));
                }, durationMs);
            }

            return id;
        },
        []
    );

    return (
        <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
            {children}
        </ToastContext.Provider>
    );
};
