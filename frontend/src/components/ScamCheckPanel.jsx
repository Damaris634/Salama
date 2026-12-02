import { useState } from "react";
import "../styles/ScamTools.css";

const SAMPLE_VERDICTS = [
    {
        verdict: "Scam",
        score: 86,
        category: "Landlord / Rent Impersonation",
        reasons: [
            "Claims payment details changed suddenly",
            "Creates urgency ('pay today')",
            "Requests transfer to an unverified channel",
        ],
        advice:
            "Do not send money. Call your landlord on a number you already trust to confirm any payment change.",
    },
    {
        verdict: "Suspicious",
        score: 54,
        category: "Fake Loan / Fuliza",
        reasons: [
            "Promises instant approval with a processing fee",
            "Uses urgent promotional phrasing",
        ],
        advice:
            "Never pay a fee or deposit to unlock a loan or reward. Verify through official channels only.",
    },
    {
        verdict: "Safe",
        score: 12,
        category: "Routine Message",
        reasons: [
            "No urgent payment demand or PIN/OTP request detected",
        ],
        advice:
            "Still verify sender details and never share your M-Pesa PIN, bank PIN, or one-time code.",
    },
];

function ScamCheckPanel({ reports = [] }) {
    const [messageText, setMessageText] = useState("");
    const [result, setResult] = useState(null);
    const [lookupQuery, setLookupQuery] = useState("");
    const [lookupResult, setLookupResult] = useState(null);

    const handleCheckMessage = (e) => {
        e.preventDefault();
        const text = messageText.trim().toLowerCase();
        if (!text) return;

        if (
            text.includes("reverse") ||
            text.includes("wrong") ||
            text.includes("landlord") ||
            text.includes("paybill") ||
            text.includes("pin") ||
            text.includes("otp") ||
            text.includes("fee")
        ) {
            setResult(
                text.includes("landlord") || text.includes("paybill") || text.includes("reverse")
                    ? SAMPLE_VERDICTS[0]
                    : SAMPLE_VERDICTS[1]
            );
        } else {
            setResult(SAMPLE_VERDICTS[2]);
        }
    };

    const handleLookup = (e) => {
        e.preventDefault();
        const q = lookupQuery.trim();
        if (!q) return;

        const matchingReports = reports.filter((item) =>
            `${item.title || ""} ${item.content || ""} ${item.phone_or_till || ""}`
                .toLowerCase()
                .includes(q.toLowerCase())
        );

        setLookupResult({
            query: q,
            count: matchingReports.length,
            isPreview: true,
        });
    };

    const verdictClass = result
        ? `verdict-${result.verdict.toLowerCase()}`
        : "";

    return (
        <div className="tools-grid">
            {/* Check a Message UI Shell */}
            <section id="check-message" className="card-panel tool-card">
                <div className="tool-header">
                    <h3>Check a Suspicious Message</h3>
                    <span className="ui-pill">UI Preview</span>
                </div>
                <p className="tool-subtext">
                    Paste an SMS or WhatsApp message to preview how verdicts, risk scores, and reasons appear.
                </p>

                <form onSubmit={handleCheckMessage} className="tool-form">
                    <label htmlFor="scamMessageInput" className="sr-only">
                        Suspicious message text
                    </label>
                    <textarea
                        id="scamMessageInput"
                        rows="4"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="e.g., Landlord changed paybill to 778899, send rent today..."
                    />
                    <button type="submit" className="btn-primary">
                        Check Message
                    </button>
                </form>

                {result && (
                    <div className={`verdict-box ${verdictClass}`}>
                        <div className="verdict-top">
                            <span className="verdict-badge">{result.verdict}</span>
                            <span className="verdict-score">Risk Score: {result.score}/100</span>
                        </div>

                        <p className="verdict-category">
                            <strong>Category:</strong> {result.category}
                        </p>

                        <div className="verdict-reasons">
                            <strong>Why it was flagged:</strong>
                            <ul>
                                {result.reasons.map((reason, idx) => (
                                    <li key={idx}>{reason}</li>
                                ))}
                            </ul>
                        </div>

                        <p className="verdict-advice">
                            <strong>Safety tip:</strong> {result.advice}
                        </p>
                    </div>
                )}
            </section>

            {/* Number / Till / Paybill Lookup UI Shell */}
            <section id="number-lookup" className="card-panel tool-card">
                <div className="tool-header">
                    <h3>Number &amp; Paybill Lookup</h3>
                    <span className="ui-pill">UI Preview</span>
                </div>
                <p className="tool-subtext">
                    Search a phone number, till, or paybill against logged reports before taking action.
                </p>

                <form onSubmit={handleLookup} className="lookup-row">
                    <label htmlFor="numberLookupInput" className="sr-only">
                        Phone number, till, or paybill
                    </label>
                    <input
                        id="numberLookupInput"
                        type="text"
                        value={lookupQuery}
                        onChange={(e) => setLookupQuery(e.target.value)}
                        placeholder="Enter 07..., till, or paybill"
                    />
                    <button type="submit" className="btn-secondary">
                        Search
                    </button>
                </form>

                {lookupResult && (
                    <div className="lookup-result">
                        <p>
                            <strong>Query:</strong> {lookupResult.query}
                        </p>
                        <p>
                            <strong>Matching entries in current list:</strong> {lookupResult.count}
                        </p>
                        <small className="lookup-note">
                            Placeholder check against current items; backend number reputation endpoint comes next.
                        </small>
                    </div>
                )}
            </section>
        </div>
    );
}

export default ScamCheckPanel;