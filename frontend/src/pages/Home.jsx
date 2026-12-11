import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import Notes from "../components/Notes";
import Footer from "../components/Footer";
import SummaryStats from "../components/SummaryStats";
import "../styles/PortalDashboard.css";
import "../styles/SpaciousForms.css";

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
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [reports, setReports] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeSection, setActiveSection] = useState("overview");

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

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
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

    const displayName = username || "Damaris";
    const latestReport = reports[0];

    return (
        <div className={`portal-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
            {/* Top Dark Header + Marquee Alert Strip */}
            <header className="portal-topbar">
                <div className="portal-brand-group">
                    <button
                        type="button"
                        className="portal-menu-btn"
                        aria-label="Toggle navigation sidebar"
                        onClick={() => setSidebarOpen((prev) => !prev)}
                    >
                        &#9776;
                    </button>
                    <Link to="/dashboard" className="portal-brand">
                        <span className="portal-shield" aria-hidden="true">🛡️</span>
                        <span>Salama Shield</span>
                    </Link>
                </div>

                <div className="portal-marquee-wrap" aria-label="Security advisory ticker">
                    <div className="portal-marquee-track">
                        <span>
                            Security Advisory: Always verify Paybill, Till, and reversal messages before sending money. Never share your M-Pesa PIN or OTP with anyone. Report suspicious numbers to protect the community.
                        </span>
                    </div>
                </div>

                <div className="portal-topbar-right">
                    <span className="portal-welcome-user">Welcome: {displayName}</span>
                    <button type="button" className="portal-logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <div className="portal-body-wrap">
                {/* Left Navigation Sidebar */}
                <aside className="portal-sidebar" aria-label="Sidebar navigation">
                    <div className="portal-sidebar-status">
                        <span className="status-dot" aria-hidden="true"></span>
                        <span>Detector Online</span>
                    </div>

                    <div className="portal-nav-heading">MAIN NAVIGATION</div>
                    <nav className="portal-nav-list">
                        <a
                            href="#overview-section"
                            className={`portal-nav-item ${activeSection === "overview" ? "active" : ""}`}
                            onClick={() => setActiveSection("overview")}
                        >
                            <span>Dashboard</span>
                        </a>
                        <a
                            href="#check-message"
                            className={`portal-nav-item ${activeSection === "check" ? "active" : ""}`}
                            onClick={() => setActiveSection("check")}
                        >
                            <span>Check Message</span>
                        </a>
                        <a
                            href="#number-lookup"
                            className={`portal-nav-item ${activeSection === "lookup" ? "active" : ""}`}
                            onClick={() => setActiveSection("lookup")}
                        >
                            <span>Number Lookup</span>
                        </a>
                        <a
                            href="#create-report"
                            className={`portal-nav-item ${activeSection === "report" ? "active" : ""}`}
                            onClick={() => setActiveSection("report")}
                        >
                            <span>Report Scam</span>
                        </a>
                        <a
                            href="#reports-list"
                            className={`portal-nav-item ${activeSection === "reports" ? "active" : ""}`}
                            onClick={() => setActiveSection("reports")}
                        >
                            <span>My Reports</span>
                        </a>
                        <Link to="/" className="portal-nav-item">
                            <span>Landing Page</span>
                        </Link>
                    </nav>
                </aside>

                {/* Main Content Area */}
                <main className="portal-main">
                    <div className="portal-breadcrumb-bar">
                        <h1 className="portal-page-title">Dashboard</h1>
                        <div className="portal-breadcrumb">Dashboard &gt; Security Portal</div>
                    </div>

                    {feedback && (
                        <div className={`status-banner status-${feedback.type}`} role="status">
                            <span>{feedback.text}</span>
                            <button
                                type="button"
                                className="status-close"
                                onClick={() => setFeedback(null)}
                            >
                                &times;
                            </button>
                        </div>
                    )}

                    {/* Top Two-Column Portal Cards */}
                    <section id="overview-section" className="portal-top-grid">
                        <div className="portal-card">
                            <div className="portal-card-header">
                                <h2>Account Summary</h2>
                                <span className="portal-card-badge">Active</span>
                            </div>
                            <div className="portal-card-body">
                                <dl className="portal-info-table">
                                    <div className="portal-info-row">
                                        <dt>Username:</dt>
                                        <dd>{displayName}</dd>
                                    </div>
                                    <div className="portal-info-row">
                                        <dt>Account Role:</dt>
                                        <dd>Community Defender</dd>
                                    </div>
                                    <div className="portal-info-row">
                                        <dt>Submitted Reports:</dt>
                                        <dd>{reports.length}</dd>
                                    </div>
                                    <div className="portal-info-row">
                                        <dt>Account Status:</dt>
                                        <dd>Active</dd>
                                    </div>
                                </dl>

                                <div className="portal-card-actions">
                                    <a href="#create-report" className="portal-action-red">
                                        Report Scam
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="portal-card">
                            <div className="portal-card-header">
                                <h2>Activity Overview</h2>
                                <span className="portal-card-sub">Live</span>
                            </div>
                            <div className="portal-card-body">
                                <dl className="portal-info-table">
                                    <div className="portal-info-row">
                                        <dt>Scam Types:</dt>
                                        <dd>SMS, Reversals, Loans &amp; Phishing</dd>
                                    </div>
                                    <div className="portal-info-row">
                                        <dt>Active Filter:</dt>
                                        <dd>
                                            {CATEGORIES.find((c) => c.value === selectedFilter)?.label || "All Categories"}
                                        </dd>
                                    </div>
                                    <div className="portal-info-row">
                                        <dt>Latest Report:</dt>
                                        <dd>{latestReport ? latestReport.title : "No reports logged yet"}</dd>
                                    </div>
                                </dl>

                                <div className="portal-card-actions">
                                    <a href="#check-message" className="portal-action-dark">
                                        Scan Message
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Summary Stats */}
                    <div className="portal-stats-wrap">
                        <SummaryStats reports={reports} />
                    </div>

                    {/* Message Checker & Number Lookup */}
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
                                        <strong>Search:</strong> &ldquo;{lookupResult.query}&rdquo;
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
            </div>

            <Footer />
        </div>
    );
}

export default Home;