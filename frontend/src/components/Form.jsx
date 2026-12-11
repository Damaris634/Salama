import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import ForgotPasswordModal from "./ForgotPasswordModal";
import "../styles/Form.css";

function Form({ route, method }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [forgotOpen, setForgotOpen] = useState(false);
    const navigate = useNavigate();

    const isLogin = method === "login";
    const title = isLogin ? "Scam Shield Login" : "Register";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await api.post(route, { username, password });
            if (isLogin) {
                localStorage.setItem("access", res.data.access);
                localStorage.setItem("refresh", res.data.refresh);
                navigate("/");
            } else {
                navigate("/login");
            }
        } catch (err) {
            setError(err.response?.data?.detail || "Invalid username or password.");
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
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    required
                />
                <input
                    className="form-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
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
                            Please enter your login details to access Salama Scam Shield security dashboard.
                        </p>

                        {error && <p className="login-error">{error}</p>}

                        <div className="form-row">
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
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