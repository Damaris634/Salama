import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import "../styles/Auth.css";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");

        const cleanUsername = username.trim();
        if (!cleanUsername || !password) {
            setErrorMsg("Please enter both your username and password.");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post("/api/token/", {
                username: cleanUsername,
                password,
            });

            if (res.status === 200) {
                localStorage.setItem(ACCESS_TOKEN, res.data.access);
                localStorage.setItem(REFRESH_TOKEN, res.data.refresh);
                navigate("/dashboard");
            }
        } catch (err) {
            const data = err.response?.data;
            if (err.response?.status === 401) {
                setErrorMsg("Invalid username or password.");
            } else if (typeof data === "string") {
                setErrorMsg(data);
            } else if (data?.detail) {
                setErrorMsg(data.detail);
            } else {
                setErrorMsg("Could not log in. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-badge" aria-hidden="true">
                        🛡️
                    </div>
                    <div>
                        <span className="auth-title">Salama</span>
                        <span className="auth-subtitle">Scam Shield</span>
                    </div>
                </div>

                <h1 className="auth-heading">Sign in to your account</h1>
                <p className="auth-subheading">
                    Access your security dashboard to analyze messages and manage scam reports.
                </p>

                {errorMsg && (
                    <div className="auth-alert auth-alert-error" role="alert">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                    <div className="auth-field">
                        <label htmlFor="login-username">Username</label>
                        <input
                            id="login-username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="auth-footer-text">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>
                <p className="auth-footer-text">
                    <Link to="/">Back to Home</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;