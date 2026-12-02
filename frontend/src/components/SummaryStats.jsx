import "../styles/ScamTools.css";

function SummaryStats({ reports = [], detectorActive = true }) {
    const totalReports = reports.length;

    const highRiskCount = reports.filter((item) => {
        const text = `${item.title || ""} ${item.content || ""} ${item.message_text || ""}`.toLowerCase();
        return (
            text.includes("scam") ||
            text.includes("reverse") ||
            text.includes("landlord") ||
            text.includes("paybill") ||
            text.includes("loan") ||
            text.includes("pin") ||
            text.includes("otp")
        );
    }).length;

    const categoriesSeen = new Set(
        reports.map((item) => {
            if (item.category) return item.category;
            const match = (item.title || "").match(/^\[([^\]]+)\]/);
            return match ? match[1] : "General";
        })
    ).size;

    return (
        <section className="stats-grid" aria-label="Dashboard summary">
            <div className="stat-card">
                <span className="stat-label">Total Reports</span>
                <strong className="stat-value">{totalReports}</strong>
                <span className="stat-hint">Logged security entries</span>
            </div>

            <div className="stat-card stat-alert">
                <span className="stat-label">Scam / High-Risk Signals</span>
                <strong className="stat-value">{highRiskCount}</strong>
                <span className="stat-hint">Keywords or impersonation cues</span>
            </div>

            <div className="stat-card">
                <span className="stat-label">Active Categories</span>
                <strong className="stat-value">{categoriesSeen}</strong>
                <span className="stat-hint">Tracked scam patterns</span>
            </div>

            <div className="stat-card">
                <span className="stat-label">Detector Status</span>
                <strong className="stat-value stat-ready">
                    {detectorActive ? "Live" : "Standby"}
                </strong>
                <span className="stat-hint">
                    {detectorActive
                        ? "Scanning via /api/check/"
                        : "Fallback rules active"}
                </span>
            </div>
        </section>
    );
}

export default SummaryStats;