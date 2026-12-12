import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import ForgotPasswordModal from "./ForgotPasswordModal";
import "../styles/Form.css";

function Form({ route, method }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [forgotOpen, setForgotOpen] = useState(false);
    const navigate = useNavigate();

    const isLogin = method === "login";
    const title = isLogin ? "Scam Shield Login" : "Create Account";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const normalizedEmail = email.trim().toLowerCase();

        try {
            if (isLogin) {
                const res = await api.post(route, {
                    username: normalizedEmail,
                    password,
                });
                localStorage.setItem("access", res.data.access);
                localStorage.setItem("refresh", res.data.refresh);
                navigate("/dashboard");
            } else {
                await api.post(route, {
                    email: normalizedEmail,
                    password,
                });
                navigate("/login");
            }
        } catch (err) {
            setError(
                err.response?.data?.email?.[0] ||
                err.response?.data?.username?.[0] ||
                err.response?.data?.password?.[0] ||
                err.response?.data?.detail ||
                (isLogin ? "Invalid email or password." : "Could not create account.")
            );
        } finally {
            setLoading(false);
        }
    };

    if (!isLogin) {
        return (
            <form onSubmit={handleSubmit} className="form-container">
                <h1>{title}</h1>
                {error && <p className="login-error">{error}</p>}
                <input
                    className="form-input"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    required
                />
                <input
                    className="form-input"
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 8 characters)"
                    required
                />
                <button className="form-button" type="submit" disabled={loading}>
                    {loading ? "Registering..." : title}
                </button>
            </form>
        );
    }

    return (
        <>
            <div className="login-backdrop">
                <div className="login-card">
                    <div className="login-banner">
                        <h1>{title}</h1>
                        <div className="login-badge">
                            <span>SCAM</span>
                            <span>SHIELD</span>
                        </div>
                    </div>

                    <form className="login-body" onSubmit={handleSubmit}>
                        <p className="login-subtitle">
                            Please enter your email and password to access the Salama Shield security dashboard.
                        </p>

                        {error && <p className="login-error">{error}</p>}

                        <div className="form-row">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="login-actions">
                            <button
                                type="button"
                                className="btn-forgot"
                                onClick={() => setForgotOpen(true)}
                            >
                                Forgot password?
                            </button>
                            <button type="submit" className="btn-signin" disabled={loading}>
                                {loading ? "Signing in..." : "Sign In"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ForgotPasswordModal
                isOpen={forgotOpen}
                onClose={() => setForgotOpen(false)}
            />
        </>
    );
}

export default Form;