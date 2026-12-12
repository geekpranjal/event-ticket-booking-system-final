import { useCallback, useEffect, useState } from "react";
import { Calendar, MapPin, Users } from "lucide-react";
import API from "../services/api";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EventBanner from "../components/EventBanner";
import EventDetailsModal from "../components/EventDetailsModal";
import { useToast } from "../context/useToast";
import { getEventStatus } from "../utils/eventHelpers";

const PAGE_SIZE = 6;

const INITIAL_FILTERS = {
    name: "",
    venue: "",
    category: "",
    startDate: "",
    endDate: "",
    minPrice: "",
    maxPrice: ""
};

const SORT_OPTIONS = {
    "date:asc": { sortBy: "date", order: "asc", label: "Date: Soonest First" },
    "date:desc": { sortBy: "date", order: "desc", label: "Date: Latest First" },
    "ticketPrice:asc": {
        sortBy: "ticketPrice",
        order: "asc",
        label: "Price: Low to High"
    },
    "ticketPrice:desc": {
        sortBy: "ticketPrice",
        order: "desc",
        label: "Price: High to Low"
    }
};

const buildSearchParams = (filters) => {
    const params = {};

    Object.entries(filters).forEach(([key, value]) => {
        const trimmed = String(value).trim();
        if (trimmed !== "") {
            params[key] = trimmed;
        }
    });

    return params;
};

const getApiErrorMessage = (err, fallback) => {
    if (err.response?.data?.message) {
        return err.response.data.message;
    }
    if (!err.response) {
        return "Unable to reach the backend server. Please ensure the backend is running on port 5000 and try again.";
    }
    return fallback;
};

function Events() {
    const { showToast } = useToast();

    const [events, setEvents] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [filterError, setFilterError] = useState("");

    const [quantities, setQuantities] = useState({});
    const [bookingEvent, setBookingEvent] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("info");

    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
    const [sortKey, setSortKey] = useState("date:asc");

    const hasActiveFilters =
        Object.keys(buildSearchParams(appliedFilters)).length > 0;

    const fetchEventPage = useCallback(
        async (activeFilters, activeSortKey, targetPage = 1, customLimit = PAGE_SIZE) => {
            const filterParams = buildSearchParams(activeFilters);
            const hasFilterParams = Object.keys(filterParams).length > 0;
            const sortConfig = SORT_OPTIONS[activeSortKey] || SORT_OPTIONS["date:asc"];

            const params = {
                ...filterParams,
                sortBy: sortConfig.sortBy,
                order: sortConfig.order,
                page: targetPage,
                limit: customLimit
            };

            const endpoint = hasFilterParams ? "/events/search" : "/events";
            const response = await API.get(endpoint, { params });

            const list = response.data.events || response.data || [];
            const total =
                typeof response.data.totalCount === "number"
                    ? response.data.totalCount
                    : list.length;

            return {
                events: list,
                totalCount: total,
                hasMore: Boolean(response.data.hasMore)
            };
        },
        []
    );

    useEffect(() => {
        let isMounted = true;

        fetchEventPage(INITIAL_FILTERS, "date:asc", 1)
            .then((result) => {
                if (isMounted) {
                    setEvents(result.events);
                    setTotalCount(result.totalCount);
                    setHasMore(result.hasMore);
                    setPage(1);
                    setError("");
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        getApiErrorMessage(
                            err,
                            "Unable to load events. Please try again."
                        )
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
    }, [fetchEventPage]);

    const handleRetry = async () => {
        setLoading(true);
        setError("");
        try {
            const result = await fetchEventPage(appliedFilters, sortKey, 1);
            setEvents(result.events);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(1);
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Unable to load events. Please try again."
            );
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSearchSubmit = async (e) => {
        e.preventDefault();
        setFilterError("");
        setError("");

        if (
            filters.startDate &&
            filters.endDate &&
            filters.startDate > filters.endDate
        ) {
            setFilterError("Start date cannot be after end date.");
            return;
        }

        if (
            filters.minPrice !== "" &&
            filters.maxPrice !== "" &&
            Number(filters.minPrice) > Number(filters.maxPrice)
        ) {
            setFilterError("Minimum price cannot exceed maximum price.");
            return;
        }

        setSearching(true);
        try {
            const nextFilters = { ...filters };
            const result = await fetchEventPage(nextFilters, sortKey, 1);
            setEvents(result.events);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(1);
            setAppliedFilters(nextFilters);
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Unable to search events. Please try again."
            );
            setError(msg);
            showToast(msg, "error");
        } finally {
            setSearching(false);
        }
    };

    const handleSortChange = async (e) => {
        const nextSortKey = e.target.value;
        setSortKey(nextSortKey);
        setError("");
        setSearching(true);

        try {
            const result = await fetchEventPage(appliedFilters, nextSortKey, 1);
            setEvents(result.events);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(1);
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Unable to sort events. Please try again."
            );
            setError(msg);
            showToast(msg, "error");
        } finally {
            setSearching(false);
        }
    };

    const handleResetFilters = async () => {
        setFilters(INITIAL_FILTERS);
        setAppliedFilters(INITIAL_FILTERS);
        setSortKey("date:asc");
        setFilterError("");
        setError("");
        setSearching(true);

        try {
            const result = await fetchEventPage(INITIAL_FILTERS, "date:asc", 1);
            setEvents(result.events);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(1);
            showToast("Filters cleared.", "info");
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Unable to load events. Please try again."
            );
            setError(msg);
            showToast(msg, "error");
        } finally {
            setSearching(false);
        }
    };

    const handleLoadMore = async () => {
        const nextPage = page + 1;
        setLoadingMore(true);
        setError("");

        try {
            const result = await fetchEventPage(appliedFilters, sortKey, nextPage);
            setEvents((prev) => [...prev, ...result.events]);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);
            setPage(nextPage);
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Unable to load more events. Please try again."
            );
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoadingMore(false);
        }
    };

    const handleQuantityChange = (eventId, value) => {
        setQuantities((previous) => ({
            ...previous,
            [eventId]: value
        }));
    };

    const handleBooking = async (event, overrideTickets = null, onSuccessClose = null) => {
        if (bookingEvent) {
            return;
        }

        setMessage("");
        setBookingEvent(event._id);

        const rawQty =
            overrideTickets !== null
                ? overrideTickets
                : quantities[event._id] ?? 1;
        const tickets = Number(rawQty);

        if (!Number.isInteger(tickets) || tickets < 1) {
            const msg = "Please enter a valid ticket quantity.";
            setMessageType("error");
            setMessage(msg);
            showToast(msg, "error");
            setBookingEvent(null);
            return;
        }

        if (new Date(event.date) <= new Date()) {
            const msg = "Cannot book tickets for an event that has already started.";
            setMessageType("error");
            setMessage(msg);
            showToast(msg, "error");
            setBookingEvent(null);
            return;
        }

        if (tickets > event.seatsAvailable) {
            const msg = "You cannot book more tickets than available seats.";
            setMessageType("error");
            setMessage(msg);
            showToast(msg, "error");
            setBookingEvent(null);
            return;
        }

        if (!localStorage.getItem("token")) {
            const msg = "Please log in before booking tickets.";
            setMessageType("error");
            setMessage(msg);
            showToast(msg, "error");
            setBookingEvent(null);
            return;
        }

        try {
            const response = await API.post(`/events/${event._id}/book`, {
                tickets
            });

            const successMsg =
                response.data.message || "Booking created successfully!";
            setMessageType("success");
            setMessage(successMsg);
            showToast(successMsg, "success");

            setQuantities((previous) => ({
                ...previous,
                [event._id]: 1
            }));

            const refreshedLimit = Math.max(PAGE_SIZE, page * PAGE_SIZE);
            const result = await fetchEventPage(
                appliedFilters,
                sortKey,
                1,
                refreshedLimit
            );
            setEvents(result.events);
            setTotalCount(result.totalCount);
            setHasMore(result.hasMore);

            if (onSuccessClose) {
                onSuccessClose();
            }
        } catch (err) {
            const msg = getApiErrorMessage(
                err,
                "Booking failed. Please try again."
            );
            setMessageType("error");
            setMessage(msg);
            showToast(msg, "error");
        } finally {
            setBookingEvent(null);
        }
    };

    if (loading) {
        return (
            <main className="page-container">
                <div className="page-header">
                    <div>
                        <h1>Upcoming Events</h1>
                        <p className="page-subtitle">
                            Loading upcoming events and seat availability...
                        </p>
                    </div>
                </div>
                <LoadingSkeleton count={6} />
            </main>
        );
    }

    return (
        <main className="page-container">
            <div className="page-header">
                <div>
                    <h1>Upcoming Events</h1>
                    <p className="page-subtitle">
                        Discover events, filter by category, date, or price, and book your seats.
                    </p>
                </div>
            </div>

            <section className="filter-panel" aria-label="Search and filter events">
                <form onSubmit={handleSearchSubmit} className="filter-form">
                    <div className="filter-grid">
                        <div className="filter-field">
                            <label htmlFor="search-name">Event Name</label>
                            <input
                                id="search-name"
                                name="name"
                                type="text"
                                placeholder="e.g. Tech Fest"
                                value={filters.name}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-venue">Venue</label>
                            <input
                                id="search-venue"
                                name="venue"
                                type="text"
                                placeholder="e.g. Delhi"
                                value={filters.venue}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-category">Category</label>
                            <input
                                id="search-category"
                                name="category"
                                type="text"
                                list="event-categories"
                                placeholder="e.g. Technology"
                                value={filters.category}
                                onChange={handleFilterChange}
                            />
                            <datalist id="event-categories">
                                <option value="Technology" />
                                <option value="Music" />
                                <option value="Sports" />
                                <option value="Business" />
                                <option value="Arts" />
                                <option value="Workshop" />
                            </datalist>
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-startDate">From Date</label>
                            <input
                                id="search-startDate"
                                name="startDate"
                                type="date"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-endDate">To Date</label>
                            <input
                                id="search-endDate"
                                name="endDate"
                                type="date"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-minPrice">Min Price (₹)</label>
                            <input
                                id="search-minPrice"
                                name="minPrice"
                                type="number"
                                min="0"
                                placeholder="0"
                                value={filters.minPrice}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div className="filter-field">
                            <label htmlFor="search-maxPrice">Max Price (₹)</label>
                            <input
                                id="search-maxPrice"
                                name="maxPrice"
                                type="number"
                                min="0"
                                placeholder="5000"
                                value={filters.maxPrice}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>

                    {filterError && (
                        <div className="alert alert-error" role="alert">
                            {filterError}
                        </div>
                    )}

                    <div className="filter-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={searching}
                        >
                            {searching ? "Searching..." : "Search & Filter"}
                        </button>
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="btn btn-outline"
                            disabled={searching}
                        >
                            Clear Filters
                        </button>
                    </div>
                </form>
            </section>

            <div className="results-toolbar">
                <p className="results-count" role="status">
                    Showing <strong>{events.length}</strong> of{" "}
                    <strong>{totalCount}</strong> matching{" "}
                    {totalCount === 1 ? "event" : "events"}
                </p>

                <div className="sort-control">
                    <label htmlFor="sort-events">Sort by:</label>
                    <select
                        id="sort-events"
                        value={sortKey}
                        onChange={handleSortChange}
                        disabled={searching}
                    >
                        {Object.entries(SORT_OPTIONS).map(([key, opt]) => (
                            <option key={key} value={key}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {message && (
                <div
                    role="status"
                    className={`alert ${
                        messageType === "error"
                            ? "alert-error"
                            : "alert-success"
                    }`}
                >
                    {message}
                </div>
            )}

            {error ? (
                <div className="state-card error-card" role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={handleRetry}
                        className="btn btn-primary"
                    >
                        Retry
                    </button>
                </div>
            ) : searching ? (
                <LoadingSkeleton count={3} />
            ) : events.length === 0 ? (
                <div className="state-card">
                    <p>
                        {hasActiveFilters
                            ? "No events match your current search filters."
                            : "No upcoming events available."}
                    </p>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="btn btn-primary"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <>
                    <div className="cards-grid">
                        {events.map((event) => {
                            const qty = Number(quantities[event._id] ?? 1);
                            const status = getEventStatus(event);
                            const isDisabled =
                                status.isSoldOut ||
                                status.isPastEvent ||
                                bookingEvent === event._id;

                            return (
                                <article
                                    key={event._id}
                                    className="card event-card event-card-visual"
                                >
                                    <EventBanner
                                        event={event}
                                        status={status}
                                        variant="card"
                                    />

                                    <div className="event-card-body">
                                        <div className="card-header">
                                            <h2>{event.name}</h2>
                                            <span className="category-pill">
                                                {event.category}
                                            </span>
                                        </div>

                                        {event.description && (
                                            <p className="event-description">
                                                {event.description}
                                            </p>
                                        )}

                                        <div className="card-details">
                                            <p className="detail-icon-row">
                                                <MapPin size={15} />
                                                <span>
                                                    <strong>Venue:</strong>{" "}
                                                    {event.venue}
                                                </span>
                                            </p>
                                            <p className="detail-icon-row">
                                                <Calendar size={15} />
                                                <span>
                                                    <strong>Date:</strong>{" "}
                                                    {new Date(
                                                        event.date
                                                    ).toLocaleString()}
                                                </span>
                                            </p>
                                            <p className="detail-icon-row">
                                                <Users size={15} />
                                                <span>
                                                    <strong>
                                                        Available Seats:
                                                    </strong>{" "}
                                                    {event.seatsAvailable}
                                                </span>
                                            </p>
                                            <p className="event-price-tag">
                                                Ticket Price: ₹
                                                {event.ticketPrice}
                                            </p>
                                        </div>

                                        <div className="booking-controls">
                                            <div className="qty-row">
                                                <label
                                                    htmlFor={`tickets-${event._id}`}
                                                >
                                                    Tickets:
                                                </label>
                                                <input
                                                    id={`tickets-${event._id}`}
                                                    type="number"
                                                    min="1"
                                                    max={Math.max(
                                                        1,
                                                        event.seatsAvailable
                                                    )}
                                                    value={
                                                        quantities[event._id] ??
                                                        1
                                                    }
                                                    onChange={(e) =>
                                                        handleQuantityChange(
                                                            event._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={isDisabled}
                                                    className="qty-input"
                                                />
                                                <span className="total-price">
                                                    Total: ₹
                                                    {event.ticketPrice *
                                                        (Number.isNaN(qty)
                                                            ? 0
                                                            : qty)}
                                                </span>
                                            </div>

                                            <div className="event-actions-row">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedEvent(event)
                                                    }
                                                    className="btn btn-outline"
                                                >
                                                    View Details
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleBooking(event)
                                                    }
                                                    disabled={isDisabled}
                                                    className="btn btn-primary"
                                                >
                                                    {status.isPastEvent
                                                        ? "Event Started"
                                                        : status.isSoldOut
                                                        ? "Sold Out"
                                                        : bookingEvent ===
                                                          event._id
                                                        ? "Booking..."
                                                        : "Book Tickets"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {hasMore && (
                        <div className="load-more-container">
                            <button
                                type="button"
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                className="btn btn-outline"
                            >
                                {loadingMore
                                    ? "Loading more..."
                                    : "Load More Events"}
                            </button>
                        </div>
                    )}
                </>
            )}

            {selectedEvent && (
                <EventDetailsModal
                    key={selectedEvent._id}
                    event={selectedEvent}
                    initialQuantity={quantities[selectedEvent._id] ?? 1}
                    isSubmitting={bookingEvent === selectedEvent._id}
                    onClose={() => setSelectedEvent(null)}
                    onConfirmBooking={handleBooking}
                />
            )}
        </main>
    );
}

export default Events;
