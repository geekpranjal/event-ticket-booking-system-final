function LoadingSkeleton({ count = 3 }) {
    return (
        <div className="cards-grid" aria-busy="true" aria-label="Loading content">
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="card skeleton-card">
                    <div className="skeleton-line skeleton-title" />
                    <div className="skeleton-line skeleton-short" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line skeleton-short" />
                    <div className="skeleton-btn" />
                </div>
            ))}
        </div>
    );
}

export default LoadingSkeleton;
