export const getEventStatus = (event) => {
    const isPastEvent = new Date(event.date) <= new Date();
    const isSoldOut = Number(event.seatsAvailable) <= 0;

    if (isPastEvent) {
        return {
            label: "Completed",
            className: "status-completed",
            isPastEvent: true,
            isSoldOut
        };
    }

    if (isSoldOut) {
        return {
            label: "Sold Out",
            className: "status-soldout",
            isPastEvent: false,
            isSoldOut: true
        };
    }

    return {
        label: "Upcoming",
        className: "status-upcoming",
        isPastEvent: false,
        isSoldOut: false
    };
};

const CATEGORY_THEMES = {
    technology: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #38bdf8 100%)",
    music: "linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #60a5fa 100%)",
    sports: "linear-gradient(135deg, #0f766e 0%, #0284c7 65%, #38bdf8 100%)",
    business: "linear-gradient(135deg, #1e293b 0%, #1d4ed8 65%, #60a5fa 100%)",
    arts: "linear-gradient(135deg, #1e40af 0%, #6366f1 65%, #93c5fd 100%)",
    workshop: "linear-gradient(135deg, #0369a1 0%, #2563eb 65%, #7dd3fc 100%)"
};

export const getCategoryGradient = (category) => {
    const key = String(category || "").trim().toLowerCase();
    return (
        CATEGORY_THEMES[key] ||
        "linear-gradient(135deg, #1e3a8a 0%, #2563eb 65%, #60a5fa 100%)"
    );
};
