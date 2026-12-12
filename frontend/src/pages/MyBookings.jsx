import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Hash, MapPin, Search, Ticket } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";
import LoadingSkeleton from "../components/LoadingSkeleton";
import ConfirmDialog from "../components/ConfirmDialog";

function MyBookings() {
    const { token } = useAuth();
    const { showToast } = useToast();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [bookingToCancel, setBookingToCancel] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const loadBookings = useCallback(async () => {
        const response = await API.get("/bookings/me");
        return response.data.bookings || [];
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await loadBookings();
            setBookings(data);
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                (!err.response
                    ? "Unable to reach the backend server. Please try again."
                    : "Unable to load your bookings.");
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        if (!token) {
            return undefined;
        }

        loadBookings()
            .then((data) => {
                if (isMounted) {
                    setBookings(data);
                    setError("");
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                            (!err.response
                                ? "Unable to reach the backend server. Please try again."
                                : "Unable to load your bookings.")
                    );
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [token, loadBookings]);

    const filteredBookings = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return bookings.filter((booking) => {
            if (statusFilter !== "all" && booking.status !== statusFilter) {
                return false;
            }

            if (!query) {
                return true;
            }

            const fields = [
                booking._id,
                booking.event?.name,
                booking.event?.venue,
                booking.event?.category
            ];

            return fields.some((field) =>
                String(field || "").toLowerCase().includes(query)
            );
        });
    }, [bookings, searchTerm, statusFilter]);

    const hasActiveFilters =
        searchTerm.trim() !== "" || statusFilter !== "all";

    const handleResetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
    };

    const handleConfirmCancel = async () => {
        if (!bookingToCancel) return;

        const bookingId = bookingToCancel._id;
        setCancellingId(bookingId);
        setMessage("");
        setError("");

        try {
            const response = await API.post(`/bookings/${bookingId}/cancel`);

            const successMsg =
                response.data.message || "Booking cancelled successfully.";
            setMessage(successMsg);
            showToast(successMsg, "success");

            const data = await loadBookings();
            setBookings(data);
            setBookingToCancel(null);
        } catch (err) {
            const errMsg =
                err.response?.data?.message || "Unable to cancel booking.";
            setError(errMsg);
            showToast(errMsg, "error");
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return (
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1>My Bookings</h1>
                        <p className="page-subtitle">
                            Loading your booking history...
                        </p>
                    </div>
                </div>
                <LoadingSkeleton count={3} />
            </main>
        );
    }

    if (error && bookings.length === 0) {
        return (
            <main className="page-container">
                <h1>My Bookings</h1>
                <div className="state-card error-card" role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={fetchBookings}
                        className="btn btn-primary"
                    >
                        Retry
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="page-container">
            <div className="page-header">
                <div>
                    <h1>My Bookings</h1>
                    <p className="page-subtitle">
                        View your booked tickets and manage upcoming reservations.
                    </p>
                </div>
                <Link to="/events" className="btn btn-outline">
                    Browse Events
                </Link>
            </div>

            {bookings.length > 0 && (
                <section
                    className="filter-panel bookings-filter-bar"
                    aria-label="Search and filter bookings"
                >
                    <div className="bookings-filter-controls">
                        <div className="filter-field bookings-search-field">
                            <label htmlFor="booking-search">
                                Search Bookings
                            </label>
                            <div className="input-with-icon">
                                <Search size={16} />
                                <input
                                    id="booking-search"
                                    type="text"
                                    placeholder="Search by booking ID, event name, or venue"
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="filter-field bookings-status-field">
                            <label htmlFor="booking-status-filter">
                                Booking Status
                            </label>
                            <select
                                id="booking-status-filter"
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                            >
                                <option value="all">All Statuses</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        {hasActiveFilters && (
                            <div className="bookings-reset-wrap">
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="btn btn-outline"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {message && (
                <div className="alert alert-success" role="status">
                    {message}
                </div>
            )}

            {error && (
                <div className="alert alert-error" role="alert">
                    {error}
                </div>
            )}

            {bookings.length === 0 ? (
                <div className="state-card">
                    <p>You haven't booked any tickets yet.</p>
                    <Link to="/events" className="btn btn-primary">
                        Browse Upcoming Events
                    </Link>
                </div>
            ) : filteredBookings.length === 0 ? (
                <div className="state-card">
                    <p>No bookings match your search or status filter.</p>
                    <button
                        type="button"
                        onClick={handleResetFilters}
                        className="btn btn-primary"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="cards-grid">
                    {filteredBookings.map((booking) => {
                        const eventDate = booking.event?.date
                            ? new Date(booking.event.date)
                            : null;
                        const isPastEvent =
                            eventDate && eventDate <= new Date();
                        const canCancel =
                            booking.status === "confirmed" &&
                            Boolean(booking.event) &&
                            !isPastEvent;

                        return (
                            <article key={booking._id} className="card booking-card">
                                <div className="card-header">
                                    <div>
                                        <span className="booking-id-pill">
                                            <Hash size={12} />
                                            Booking ID: {booking._id}
                                        </span>
                                        <h2>
                                            {booking.event?.name ||
                                                "Event no longer available"}
                                        </h2>
                                    </div>
                                    <span
                                        className={`status-badge status-${booking.status}`}
                                    >
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="card-details">
                                    <p className="detail-icon-row">
                                        <MapPin size={15} />
                                        <span>
                                            <strong>Venue:</strong>{" "}
                                            {booking.event?.venue ||
                                                "Not available"}
                                        </span>
                                    </p>
                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {booking.event?.category ||
                                            "Not available"}
                                    </p>
                                    <p className="detail-icon-row">
                                        <Calendar size={15} />
                                        <span>
                                            <strong>Event Date:</strong>{" "}
                                            {eventDate
                                                ? eventDate.toLocaleString()
                                                : "Not available"}
                                        </span>
                                    </p>
                                    <p>
                                        <strong>Booking Date:</strong>{" "}
                                        {new Date(
                                            booking.bookingDate ||
                                                booking.createdAt
                                        ).toLocaleString()}
                                    </p>
                                    <p className="detail-icon-row">
                                        <Ticket size={15} />
                                        <span>
                                            <strong>Number of Tickets:</strong>{" "}
                                            {booking.tickets}
                                        </span>
                                    </p>
                                    <p>
                                        <strong>Ticket Price:</strong> ₹
                                        {booking.ticketPrice}
                                    </p>
                                    <p className="event-price-tag">
                                        Total Amount: ₹{booking.totalPrice}
                                    </p>
                                </div>

                                {canCancel && (
                                    <div className="card-actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setBookingToCancel(booking)
                                            }
                                            disabled={
                                                cancellingId === booking._id
                                            }
                                            className="btn btn-danger"
                                        >
                                            {cancellingId === booking._id
                                                ? "Cancelling..."
                                                : "Cancel Booking"}
                                        </button>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(bookingToCancel)}
                title="Cancel Booking"
                message={
                    bookingToCancel
                        ? `Are you sure you want to cancel your booking for "${
                              bookingToCancel.event?.name || "this event"
                          }" (${bookingToCancel.tickets} ${
                              bookingToCancel.tickets === 1
                                  ? "ticket"
                                  : "tickets"
                          })? Cancelled tickets will be returned to available seats.`
                        : ""
                }
                confirmLabel="Yes, Cancel Booking"
                cancelLabel="Keep Booking"
                variant="danger"
                isProcessing={Boolean(cancellingId)}
                onConfirm={handleConfirmCancel}
                onCancel={() => {
                    if (!cancellingId) {
                        setBookingToCancel(null);
                    }
                }}
            />
        </main>
    );
}

export default MyBookings;
