import { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, Tag, Users, X } from "lucide-react";
import EventBanner from "./EventBanner";
import { getEventStatus } from "../utils/eventHelpers";

function EventDetailsModal({
    event,
    initialQuantity = 1,
    isSubmitting = false,
    onClose,
    onConfirmBooking
}) {
    const [quantity, setQuantity] = useState(() =>
        Math.max(1, Number(initialQuantity) || 1)
    );

    useEffect(() => {
        if (!event) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !isSubmitting) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [event, isSubmitting, onClose]);

    if (!event) {
        return null;
    }

    const status = getEventStatus(event);
    const eventDate = new Date(event.date);
    const numericQty = Number(quantity);
    const validQty = Number.isInteger(numericQty) && numericQty > 0 ? numericQty : 0;
    const totalPayable = event.ticketPrice * validQty;
    const cannotBook = status.isPastEvent || status.isSoldOut || isSubmitting;

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirmBooking(event, numericQty, () => onClose());
    };

    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onClick={(e) => {
                if (e.target === e.currentTarget && !isSubmitting) {
                    onClose();
                }
            }}
        >
            <div
                className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-event-title"
            >
                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    disabled={isSubmitting}
                    aria-label="Close event details"
                >
                    <X size={20} />
                </button>

                <EventBanner event={event} status={status} variant="modal" />

                <div className="modal-body">
                    <div className="modal-title-row">
                        <div>
                            <span className="event-code">{event.eventCode}</span>
                            <h2 id="modal-event-title">{event.name}</h2>
                        </div>
                        <span className="category-pill">
                            <Tag size={13} />
                            {event.category}
                        </span>
                    </div>

                    <p className="modal-description">
                        {event.description && event.description.trim()
                            ? event.description
                            : `Join us for ${event.name} at ${event.venue}. Reserve your seats online with instant booking confirmation.`}
                    </p>

                    <div className="modal-info-grid">
                        <div className="modal-info-item">
                            <MapPin size={16} />
                            <div>
                                <span className="info-label">Venue</span>
                                <span className="info-value">{event.venue}</span>
                            </div>
                        </div>

                        <div className="modal-info-item">
                            <Calendar size={16} />
                            <div>
                                <span className="info-label">Date</span>
                                <span className="info-value">
                                    {eventDate.toLocaleDateString(undefined, {
                                        weekday: "short",
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric"
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="modal-info-item">
                            <Clock size={16} />
                            <div>
                                <span className="info-label">Time</span>
                                <span className="info-value">
                                    {eventDate.toLocaleTimeString(undefined, {
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="modal-info-item">
                            <Users size={16} />
                            <div>
                                <span className="info-label">Available Seats</span>
                                <span className="info-value">
                                    {event.seatsAvailable}
                                </span>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="modal-booking-form">
                        <div className="modal-qty-row">
                            <label htmlFor="modal-ticket-qty">
                                Select Ticket Quantity
                            </label>
                            <input
                                id="modal-ticket-qty"
                                type="number"
                                min="1"
                                max={Math.max(1, event.seatsAvailable)}
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                disabled={cannotBook}
                                className="qty-input"
                            />
                        </div>

                        <div className="booking-summary-box">
                            <div className="summary-row">
                                <span>Ticket Price</span>
                                <span>₹{event.ticketPrice}</span>
                            </div>
                            <div className="summary-row">
                                <span>Tickets Selected</span>
                                <span>{validQty}</span>
                            </div>
                            <div className="summary-row summary-total">
                                <span>Total Payable Amount</span>
                                <span>₹{totalPayable}</span>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                Close
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={cannotBook}
                            >
                                {status.isPastEvent
                                    ? "Event Completed"
                                    : status.isSoldOut
                                    ? "Sold Out"
                                    : isSubmitting
                                    ? "Confirming..."
                                    : "Confirm Booking"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default EventDetailsModal;
