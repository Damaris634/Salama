import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";

export default function ResetPassword() {
    const { uid, token } = useParams();
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (newPassword.length < 8) {
            setErrorMessage("Password must be at least 8 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            await api.post("/api/auth/password-reset/confirm/", {
                uid,
                token,
                new_password: newPassword,
            });
            setSuccessMessage("Password updated! Redirecting to sign in...");
            setTimeout(() => navigate("/login"), 1800);
        } catch (err) {
            setErrorMessage(
                err.response?.data?.new_password?.[0] ||
                err.response?.data?.detail ||
                "Reset link is invalid or expired."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
            <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                <h1 className="mb-2 text-xl font-bold text-white">Set New Password</h1>
                <p className="mb-5 text-sm text-slate-400">
                    Choose a strong new password for your Salama Shield account.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-slate-200">
                            New Password
                        </label>
                        <input
                            id="new-password"
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label htmlFor="confirm-password" className="mb-1 block text-sm font-medium text-slate-200">
                            Confirm New Password
                        </label>
                        <input
                            id="confirm-password"
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                        />
                    </div>

                    {errorMessage && (
                        <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-sm text-red-200">
                            {errorMessage}
                        </p>
                    )}

                    {successMessage && (
                        <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-3 py-2 text-sm text-emerald-200">
                            {successMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                    >
                        {submitting ? "Updating Password..." : "Update Password"}
                    </button>
                </form>

                <div className="mt-4 text-center">
                    <Link to="/login" className="text-sm text-emerald-400 hover:underline">
                        Return to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}