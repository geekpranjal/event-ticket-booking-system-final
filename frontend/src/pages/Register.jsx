import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, TicketCheck } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";

function Register() {
    const navigate = useNavigate();
    const { isAuthenticated, user, register } = useAuth();
    const { showToast } = useToast();
    const redirectTimerRef = useRef(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    if (isAuthenticated) {
        return (
            <Navigate
                to={user?.role === "admin" ? "/admin" : "/events"}
                replace
            />
        );
    }

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmedName = formData.name.trim();
        const trimmedEmail = formData.email.trim();

        if (!trimmedName || !trimmedEmail) {
            setError("Name and email address are required.");
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await register({
                name: trimmedName,
                email: trimmedEmail,
                password: formData.password
            });

            const successMsg =
                response.message || "Registration successful!";
            setSuccess(successMsg);
            showToast(successMsg, "success");

            redirectTimerRef.current = setTimeout(() => {
                navigate("/login");
            }, 1000);
        } catch (err) {
            let msg = "An unexpected error occurred.";
            if (err.response) {
                msg =
                    err.response.data?.message ||
                    `Registration failed (status ${err.response.status}).`;
            } else if (err.request) {
                msg =
                    "Unable to reach the backend. Check whether the server is running.";
            } else if (err.message) {
                msg = err.message;
            }
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-brand" aria-label="EVENTORA">
                    <span className="brand-mark"><TicketCheck size={21} strokeWidth={2.2} /></span>
                    <span>EVENTORA</span>
                </div>
                <h1>Create Account</h1>
                <p>Create your account and make room for something unforgettable.</p>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="success-message" role="status">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-input-wrap">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Create a password (min 6 characters)"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/login">Login here</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
