import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetStatus, setResetStatus] = useState("");
  const [resetError, setResetError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await api.post("/api/token/", {
        username: normalizedEmail,
        password,
      });
      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetStatus("");

    const trimmed = resetEmail.trim().toLowerCase();
    if (!trimmed) {
      setResetError("Please enter your email address.");
      return;
    }

    setResetLoading(true);
    try {
      const res = await api.post("/api/auth/password-reset/", { email: trimmed });
      setResetStatus(
        res.data?.detail || "If an account with that email exists, a reset link has been sent."
      );
      setResetEmail("");
    } catch (err) {
      setResetError(
        err.response?.data?.email?.[0] ||
          err.response?.data?.detail ||
          "Unable to send reset request."
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <>
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f3f7f4",
          padding: "24px 16px",
        }}
      >
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: "440px",
            backgroundColor: "#ffffff",
            borderRadius: "14px",
            borderTop: "4px solid #15803d",
            boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
            padding: "28px",
          }}
        >
          <div style={{ marginBottom: "18px" }}>
            <div style={{ fontWeight: 700, fontSize: "1.05rem", color: "#0f172a" }}>
              Salama
            </div>
            <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#15803d" }}>
              Scam Shield
            </div>
          </div>

          <h1 style={{ margin: "0 0 6px", fontSize: "1.65rem", color: "#0f172a" }}>
            Sign in to your account
          </h1>
          <p style={{ margin: "0 0 20px", fontSize: "0.92rem", color: "#475569" }}>
            Access your security dashboard to analyze messages and manage scam reports.
          </p>

          {error && (
            <div
              style={{
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                padding: "10px 12px",
                borderRadius: "8px",
                fontSize: "0.88rem",
                marginBottom: "14px",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "14px" }}>
              <label
                htmlFor="email"
                style={{
                  display: "block",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  color: "#0f172a",
                  marginBottom: "6px",
                }}
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.95rem",
                }}
              />
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label
                htmlFor="password"
                style={{
                  display: "block",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  color: "#0f172a",
                  marginBottom: "6px",
                }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.95rem",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: "16px",
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setResetError("");
                  setResetStatus("");
                  setForgotOpen(true);
                }}
                style={{
                  position: "relative",
                  zIndex: 2,
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "#15803d",
                  fontWeight: 600,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#15803d",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.98rem",
                cursor: "pointer",
              }}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div
            style={{
              marginTop: "18px",
              textAlign: "center",
              fontSize: "0.9rem",
              color: "#475569",
            }}
          >
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              style={{ color: "#15803d", fontWeight: 600, textDecoration: "none" }}
            >
              Create one
            </Link>
          </div>

          <div style={{ marginTop: "10px", textAlign: "center" }}>
            <Link
              to="/"
              style={{
                color: "#15803d",
                fontWeight: 600,
                fontSize: "0.9rem",
                textDecoration: "none",
              }}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      {forgotOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(2, 6, 23, 0.75)",
            padding: "16px",
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{
              width: "100%",
              maxWidth: "420px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              borderTop: "4px solid #15803d",
              padding: "24px",
              boxShadow: "0 20px 45px rgba(0, 0, 0, 0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#0f172a" }}>
                Reset Your Password
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.4rem",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>

            <p style={{ margin: "0 0 16px", fontSize: "0.9rem", color: "#475569" }}>
              Enter your account email and we&apos;ll send a password reset link.
            </p>

            <form onSubmit={handleForgotSubmit}>
              <label
                htmlFor="forgot-modal-email"
                style={{
                  display: "block",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  color: "#0f172a",
                  marginBottom: "6px",
                }}
              >
                Email Address
              </label>
              <input
                id="forgot-modal-email"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.95rem",
                  marginBottom: "12px",
                }}
              />

              {resetError && (
                <div
                  style={{
                    backgroundColor: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontSize: "0.85rem",
                    marginBottom: "12px",
                  }}
                >
                  {resetError}
                </div>
              )}

              {resetStatus && (
                <div
                  style={{
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontSize: "0.85rem",
                    marginBottom: "12px",
                  }}
                >
                  {resetStatus}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#334155",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#15803d",
                    color: "#ffffff",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {resetLoading ? "Sending..." : "Send Reset Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}