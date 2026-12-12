import { useState } from "react";
import { Calendar, Ticket } from "lucide-react";
import { getCategoryGradient } from "../utils/eventHelpers";

function EventBanner({ event, status, variant = "card" }) {
    const [failedUrl, setFailedUrl] = useState("");
    const hasImage = Boolean(event.imageUrl && event.imageUrl !== failedUrl);

    return (
        <div className={`event-banner event-banner-${variant}`}>
            {hasImage ? (
                <img
                    src={event.imageUrl}
                    alt={event.name}
                    className="event-banner-img"
                    onError={() => setFailedUrl(event.imageUrl)}
                />
            ) : (
                <div
                    className="event-banner-fallback"
                    style={{ background: getCategoryGradient(event.category) }}
                    aria-hidden="true"
                >
                    <div className="banner-pattern-icon">
                        <Ticket size={variant === "modal" ? 42 : 32} />
                    </div>
                    <div className="banner-fallback-meta">
                        <span className="banner-code-tag">{event.eventCode}</span>
                        <span className="banner-date-chip">
                            <Calendar size={14} />
                            {new Date(event.date).toLocaleDateString()}
                        </span>
                    </div>
                </div>
            )}

            {status && (
                <span className={`event-status-badge ${status.className}`}>
                    {status.label}
                </span>
            )}
        </div>
    );
}

export default EventBanner;
