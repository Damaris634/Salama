import { useState, useEffect } from "react";
import api from "../api";
import Notes from "../components/Notes";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SummaryStats from "../components/SummaryStats";
import "../styles/Home.css";
import "../styles/Layout.css";

const CATEGORIES = [
    { value: "all", label: "All Categories" },
    { value: "mpesa_reversal", label: "M-Pesa Reversal" },
    { value: "landlord_rent", label: "Landlord / Rent" },
    { value: "fake_loan", label: "Fake Loan / Fuliza" },
    { value: "fake_job", label: "Fake Job Offer" },
    { value: "impersonation", label: "Bank / KRA / Safaricom" },
    { value: "pin_otp", label: "PIN / OTP Phishing" },
    { value: "other", label: "Other Scam" },
];

function Home() {
    const [username, setUsername] = useState("");
    const [reports, setReports] = useState([]);
    
    // Create Report State
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("mpesa_reversal");
    const [phoneOrTill, setPhoneOrTill] = useState("");
    const [messageText, setMessageText] = useState("");
    
    // Check Message State
    const [checkInput, setCheckInput] = useState("");
    const [checkResult, setCheckResult] = useState(null);
    const [checking, setChecking] = useState(false);

    // Number Lookup State
    const [lookupQuery, setLookupQuery] = useState("");
    const [lookupResult, setLookupResult] = useState(null);
    const [searchingNumber, setSearchingNumber] = useState(false);

    // Filtering & Feedback State
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [loadingReports, setLoadingReports] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);

    useEffect(() => {
        getUserInfo();
        getReports();
    }, []);

    const getUserInfo = () => {
        api.get("/api/user/info/")
            .then((res) => setUsername(res.data.username))
            .catch(() => setUsername("User"));
    };

    const getReports = (cat = selectedFilter) => {
        setLoadingReports(true);
        const url = cat && cat !== "all" ? `/api/reports/?category=${cat}` : "/api/reports/";
        
        api.get(url)
            .then((res) => {
                setReports(Array.isArray(res.data) ? res.data : []);
            })
            .catch((err) => {
                setFeedback({
                    type: "error",
                    text: err.response?.data?.detail || "Failed to load reports.",
                });
            })
            .finally(() => setLoadingReports(false));
    };

    const handleFilterChange = (e) => {
        const val = e.target.value;
        setSelectedFilter(val);
        getReports(val);
    };

    const handleCreateReport = (e) => {
        e.preventDefault();
        setFeedback(null);
        setSubmitting(true);

        api.post("/api/reports/", {
            title: title.trim(),
            category: category,
            phone_or_till: phoneOrTill.trim(),
            message_text: messageText.trim(),
        })
            .then((res) => {
                if (res.status === 201) {
                    setFeedback({ type: "success", text: "Scam report submitted successfully!" });
                    setTitle("");
                    setPhoneOrTill("");
                    setMessageText("");
                    getReports(selectedFilter);
                }
            })
            .catch((err) => {
                setFeedback({
                    type: "error",
                    text: err.response?.data?.detail || "Could not submit report.",
                });
            })
            .finally(() => setSubmitting(false));
    };

    const handleDeleteReport = (id) => {
        api.delete(`/api/reports/${id}/`)
            .then((res) => {
                if (res.status === 204) {
                    setFeedback({ type: "success", text: "Report deleted." });
                    getReports(selectedFilter);
                }
            })
            .catch((err) => {
                setFeedback({
                    type: "error",
                    text: err.response?.data?.detail || "Failed to delete report.",
                });
            });
    };

    const handleCheckMessage = (e) => {
        e.preventDefault();
        if (!checkInput.trim()) return;

        setChecking(true);
        setCheckResult(null);

        api.post("/api/check/", { message_text: checkInput.trim() })
            .then((res) => {
                setCheckResult(res.data);
            })
            .catch((err) => {
                setFeedback({
                    type: "error",
                    text: err.response?.data?.message_text?.[0] || "Check failed. Please try again.",
                });
            })
            .finally(() => setChecking(false));
    };

    const handleLookupNumber = (e) => {
        e.preventDefault();
        if (!lookupQuery.trim()) return;

        setSearchingNumber(true);
        setLookupResult(null);

        api.get(`/api/numbers/?q=${encodeURIComponent(lookupQuery.trim())}`)
            .then((res) => {
                setLookupResult(res.data);
            })
            .catch(() => {
                setFeedback({ type: "error", text: "Number lookup failed." });
            })
            .finally(() => setSearchingNumber(false));
    };

    return (
        <div className="salama-shell">
            <Navbar />

            <main className="dashboard-body salama-main">
                <div className="welcome-banner">
                    <h1>Welcome, {username || "Damaris"}</h1>
                    <p>Check suspicious messages, track scam patterns, and log community reports.</p>
                </div>

                {feedback && (
                    <div className={`status-banner status-${feedback.type}`} role="status">
                        <span>{feedback.text}</span>
                        <button
                            type="button"
                            className="status-close"
                            onClick={() => setFeedback(null)}
                        >
                            ×
                        </button>
                    </div>
                )}

                <SummaryStats reports={reports} />

                {/* Check Message & Lookup Panel */}
                <div className="tools-grid">
                    <section id="check-message" className="card-panel tool-card">
                        <div className="tool-header">
                            <h3>Check a Suspicious Message</h3>
                        </div>
                        <p className="tool-subtext">
                            Paste an SMS or WhatsApp message to scan for known scam patterns and risk indicators.
                        </p>

                        <form onSubmit={handleCheckMessage} className="tool-form">
                            <textarea
                                rows="4"
                                value={checkInput}
                                onChange={(e) => setCheckInput(e.target.value)}
                                placeholder="e.g., Landlord changed paybill to 778899, send rent today..."
                                required
                            />
                            <button type="submit" className="btn-primary" disabled={checking}>
                                {checking ? "Analyzing..." : "Check Message"}
                            </button>
                        </form>

                        {checkResult && (
                            <div className={`verdict-box verdict-${checkResult.verdict}`}>
                                <div className="verdict-top">
                                    <span className="verdict-badge">{checkResult.verdict}</span>
                                    <span className="verdict-score">Risk Score: {checkResult.risk_score}/100</span>
                                </div>
                                <p className="verdict-category">
                                    <strong>Category:</strong> {checkResult.category_label}
                                </p>
                                <div className="verdict-reasons">
                                    <strong>Flags Detected:</strong>
                                    <ul>
                                        {checkResult.reasons.map((r, idx) => (
                                            <li key={idx}>{r}</li>
                                        ))}
                                    </ul>
                                </div>
                                <p className="verdict-advice">
                                    <strong>Safety Tip:</strong> {checkResult.advice}
                                </p>
                            </div>
                        )}
                    </section>

                    <section id="number-lookup" className="card-panel tool-card">
                        <div className="tool-header">
                            <h3>Number &amp; Paybill Lookup</h3>
                        </div>
                        <p className="tool-subtext">
                            Search a phone number, till, or paybill against submitted reports.
                        </p>

                        <form onSubmit={handleLookupNumber} className="lookup-row">
                            <input
                                type="text"
                                value={lookupQuery}
                                onChange={(e) => setLookupQuery(e.target.value)}
                                placeholder="Enter phone, till, or paybill..."
                                required
                            />
                            <button type="submit" className="btn-secondary" disabled={searchingNumber}>
                                {searchingNumber ? "Searching..." : "Search"}
                            </button>
                        </form>

                        {lookupResult && (
                            <div className="lookup-result">
                                <p>
                                    <strong>Search:</strong> "{lookupResult.query}"
                                </p>
                                <p>
                                    <strong>Matching Reports:</strong> {lookupResult.count}
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Create Report & Reports List */}
                <div className="dashboard-grid">
                    <section id="create-report" className="card-panel create-panel">
                        <h3>Report a Suspicious Message</h3>
                        <form onSubmit={handleCreateReport} className="note-form">
                            <div className="form-group">
                                <label htmlFor="category">Scam Category</label>
                                <select
                                    id="category"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    {CATEGORIES.filter((c) => c.value !== "all").map((cat) => (
                                        <option key={cat.value} value={cat.value}>
                                            {cat.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="title">Short Summary / Headline</label>
                                <input
                                    type="text"
                                    id="title"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Fake M-Pesa reversal SMS"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="phoneOrTill">Phone, Till, or Paybill (Optional)</label>
                                <input
                                    type="text"
                                    id="phoneOrTill"
                                    value={phoneOrTill}
                                    onChange={(e) => setPhoneOrTill(e.target.value)}
                                    placeholder="e.g., 0712345678 or Paybill 522522"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="messageText">Suspicious Message Details</label>
                                <textarea
                                    id="messageText"
                                    required
                                    rows="4"
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Paste the SMS or WhatsApp text..."
                                ></textarea>
                            </div>

                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? "Submitting..." : "Submit Report"}
                            </button>
                        </form>
                    </section>

                    <section id="reports-list" className="card-panel list-panel">
                        <div className="list-header">
                            <h3>Submitted Reports ({reports.length})</h3>
                            <div className="filter-group">
                                <label htmlFor="categoryFilter">Filter:</label>
                                <select
                                    id="categoryFilter"
                                    value={selectedFilter}
                                    onChange={handleFilterChange}
                                >
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat.value} value={cat.value}>
                                            {cat.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {loadingReports ? (
                            <p className="empty-state">Loading reports...</p>
                        ) : reports.length === 0 ? (
                            <p className="empty-state">No reports found for this view.</p>
                        ) : (
                            <div className="notes-list">
                                {reports.map((report) => (
                                    <Notes
                                        note={{
                                            id: report.id,
                                            title: report.title,
                                            content: report.message_text,
                                            category: report.category_display,
                                            phone_or_till: report.phone_or_till,
                                            created_at: report.created_at,
                                        }}
                                        onDelete={handleDeleteReport}
                                        key={report.id}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default Home;