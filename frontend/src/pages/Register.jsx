import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import "../styles/Auth.css";

function Register({ route = "/api/user/register/" }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        const cleanUsername = username.trim();
        if (!cleanUsername || !password) {
            setErrorMsg("Please enter both a username and a password.");
            return;
        }

        if (password.length < 6) {
            setErrorMsg("Password should be at least 6 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMsg("Passwords do not match.");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post(route, {
                username: cleanUsername,
                password,
            });

            if (res.status === 201 || res.status === 200) {
                setSuccessMsg("Account created! Redirecting to sign in...");
                setTimeout(() => {
                    navigate("/login");
                }, 900);
            }
        } catch (err) {
            const data = err.response?.data;
            if (typeof data === "string") {
                setErrorMsg(data);
            } else if (data?.username) {
                setErrorMsg(
                    Array.isArray(data.username) ? data.username[0] : data.username
                );
            } else if (data?.password) {
                setErrorMsg(
                    Array.isArray(data.password) ? data.password[0] : data.password
                );
            } else if (data?.detail) {
                setErrorMsg(data.detail);
            } else {
                setErrorMsg("Could not create account. Please try again.");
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

                <h1 className="auth-heading">Create your account</h1>
                <p className="auth-subheading">
                    Check suspicious messages, look up numbers, and log scam reports.
                </p>

                {errorMsg && (
                    <div className="auth-alert auth-alert-error" role="alert">
                        {errorMsg}
                    </div>
                )}

                {successMsg && (
                    <div className="auth-alert auth-alert-success" role="status">
                        {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                    <div className="auth-field">
                        <label htmlFor="reg-username">Username</label>
                        <input
                            id="reg-username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Choose a username"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="reg-password">Password</label>
                        <input
                            id="reg-password"
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="reg-confirm-password">Confirm Password</label>
                        <input
                            id="reg-confirm-password"
                            type="password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="auth-footer-text">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
                <p className="auth-footer-text">
                    <Link to="/">Back to Home</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;