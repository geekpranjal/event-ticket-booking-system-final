import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, TicketCheck } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";

function Login() {
    const navigate = useNavigate();
    const { isAuthenticated, user, login } = useAuth();
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (isAuthenticated) {
        return (
            <Navigate
                to={user?.role === "admin" ? "/admin" : "/events"}
                replace
            />
        );
    }

    // Update form fields
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Submit login form
    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmedEmail = formData.email.trim();
        if (!trimmedEmail || !formData.password) {
            setError("Please enter both email and password.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const data = await login({
                email: trimmedEmail,
                password: formData.password
            });

            showToast(
                `Welcome back, ${data.user?.name || "User"}!`,
                "success"
            );

            navigate(
                data.user?.role === "admin" ? "/admin" : "/events",
                { replace: true }
            );
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                (!err.response
                    ? "Unable to reach the backend server. Please try again."
                    : "Login failed. Please try again.");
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
                <h1>Welcome Back</h1>
                <p>Sign in to pick up where your next experience begins.</p>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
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
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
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
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account?{" "}
                    <Link to="/register">Register here</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
