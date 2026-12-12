import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    CalendarDays,
    ChevronDown,
    Compass,
    LogOut,
    Menu,
    Search,
    TicketCheck,
    X
} from "lucide-react";
import { useAuth } from "../context/useAuth";

function Navbar() {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    if (!isAuthenticated) return null;

    const closeMenus = () => {
        setMenuOpen(false);
        setProfileOpen(false);
    };

    const handleLogout = () => {
        logout();
        closeMenus();
        navigate("/login");
    };

    const initials = (user?.name || user?.email || "U")
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link to="/events" className="navbar-brand" onClick={closeMenus}>
                    <span className="brand-mark"><TicketCheck size={21} strokeWidth={2.2} /></span>
                    <span>EVENTORA</span>
                </Link>

                <nav className={`navbar-links${menuOpen ? " is-open" : ""}`} aria-label="Primary navigation">
                    <NavLink to="/events" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`} onClick={closeMenus}>
                        <Compass size={16} /> Explore
                    </NavLink>
                    <Link to="/events#upcoming-events" className="nav-link" onClick={closeMenus}>
                        <CalendarDays size={16} /> Upcoming Events
                    </Link>
                    <NavLink to="/my-bookings" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`} onClick={closeMenus}>
                        My Bookings
                    </NavLink>
                </nav>

                <div className="navbar-actions">
                    <Link to="/events#discover" className="icon-button nav-search" aria-label="Search events" onClick={closeMenus}>
                        <Search size={19} />
                    </Link>
                    <div className="profile-wrap">
                        <button
                            type="button"
                            className={`profile-button${profileOpen ? " is-open" : ""}`}
                            aria-expanded={profileOpen}
                            aria-haspopup="menu"
                            onClick={() => setProfileOpen((open) => !open)}
                        >
                            <span className="user-avatar">{initials}</span>
                            <span className="profile-name">{user?.name || user?.email || "Account"}</span>
                            <ChevronDown size={15} className="profile-chevron" />
                        </button>
                        {profileOpen && (
                            <div className="profile-menu" role="menu">
                                <div className="profile-menu-user">
                                    <span className="user-avatar">{initials}</span>
                                    <span><strong>{user?.name || "Welcome"}</strong><small>{user?.email}</small></span>
                                </div>
                                {user?.role === "admin" && (
                                    <Link to="/admin" role="menuitem" onClick={closeMenus}>Admin dashboard</Link>
                                )}
                                <button type="button" role="menuitem" onClick={handleLogout}>
                                    <LogOut size={16} /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        className="icon-button mobile-menu-toggle"
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
