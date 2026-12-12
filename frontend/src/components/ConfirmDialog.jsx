import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

function ConfirmDialog({
    isOpen,
    title = "Confirm Action",
    message = "Are you sure you want to proceed?",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "danger",
    isProcessing = false,
    onConfirm,
    onCancel
}) {
    useEffect(() => {
        if (!isOpen) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !isProcessing) {
                onCancel();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, isProcessing, onCancel]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onClick={(e) => {
                if (e.target === e.currentTarget && !isProcessing) {
                    onCancel();
                }
            }}
        >
            <div
                className="modal-content confirm-dialog-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
            >
                <button
                    type="button"
                    className="modal-close"
                    onClick={onCancel}
                    disabled={isProcessing}
                    aria-label="Close confirmation dialog"
                >
                    <X size={18} />
                </button>

                <div className="confirm-dialog-body">
                    <div
                        className={`confirm-icon-wrap confirm-icon-${variant}`}
                        aria-hidden="true"
                    >
                        <AlertTriangle size={24} />
                    </div>
                    <h2 id="confirm-dialog-title">{title}</h2>
                    <p className="confirm-dialog-message">{message}</p>

                    <div className="modal-actions confirm-dialog-actions">
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={onCancel}
                            disabled={isProcessing}
                        >
                            {cancelLabel}
                        </button>
                        <button
                            type="button"
                            className={`btn btn-${variant}`}
                            onClick={onConfirm}
                            disabled={isProcessing}
                        >
                            {isProcessing ? "Processing..." : confirmLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;
