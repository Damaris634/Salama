import { useState } from "react";
import api from "../api";

export default function ForgotPasswordModal({ isOpen, onClose }) {
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    if (!isOpen) return null;

    async function handleSubmit(e) {
        e.preventDefault();
        setErrorMessage("");
        setStatusMessage("");

        const trimmed = email.trim();
        if (!trimmed) {
            setErrorMessage("Please enter your email address.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await api.post("/api/auth/password-reset/", { email: trimmed });
            setStatusMessage(
                res.data?.detail || "If an account with that email exists, a reset link has been sent."
            );
            setEmail("");
        } catch (err) {
            setErrorMessage(
                err.response?.data?.email?.[0] ||
                err.response?.data?.detail ||
                "Unable to send reset request."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-password-title"
        >
            <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                    <h2 id="forgot-password-title" className="text-lg font-bold text-white">
                        Reset Your Password
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                        aria-label="Close modal"
                    >
                        &times;
                    </button>
                </div>

                <p className="mb-4 text-sm text-slate-300">
                    Enter the email linked to your Salama Shield account and we&apos;ll send you a
                    password reset link.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="reset-email" className="mb-1 block text-sm font-medium text-slate-200">
                            Email Address
                        </label>
                        <input
                            id="reset-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
                        />
                    </div>

                    {errorMessage && (
                        <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-sm text-red-200">
                            {errorMessage}
                        </p>
                    )}

                    {statusMessage && (
                        <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-3 py-2 text-sm text-emerald-200">
                            {statusMessage}
                        </p>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
                        >
                            Back to Sign In
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                        >
                            {submitting ? "Sending..." : "Send Reset Link"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}