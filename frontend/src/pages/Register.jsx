import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/user/register/", {
        email: normalizedEmail,
        password,
      });
      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.email?.[0] ||
          err.response?.data?.username?.[0] ||
          err.response?.data?.password?.[0] ||
          err.response?.data?.detail ||
          "Could not create account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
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
          Create your account
        </h1>
        <p style={{ margin: "0 0 20px", fontSize: "0.92rem", color: "#475569" }}>
          Check suspicious messages, look up numbers, and log scam reports.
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

        <form onSubmit={handleSubmit}>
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

          <div style={{ marginBottom: "14px" }}>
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
              autoComplete="new-password"
              placeholder="Create a password"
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

          <div style={{ marginBottom: "18px" }}>
            <label
              htmlFor="confirmPassword"
              style={{
                display: "block",
                fontWeight: 600,
                fontSize: "0.9rem",
                color: "#0f172a",
                marginBottom: "6px",
              }}
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
            {loading ? "Creating Account..." : "Create Account"}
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
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#15803d", fontWeight: 600, textDecoration: "none" }}>
            Sign in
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
  );
}

