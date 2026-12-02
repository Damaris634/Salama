import { Link } from "react-router-dom";
import "../styles/ReportCard.css";

const CATEGORIES = [
    "M-Pesa Reversal",
    "Landlord / Rent",
    "Fake Loan / Fuliza",
    "Fake Job Offer",
    "Bank / KRA / Safaricom",
    "PIN / OTP Phishing",
    "Other Scam",
];

function detectCategory(note) {
    if (note.category) return note.category;
    const combined = `${note.title || ""} ${note.content || ""}`.toLowerCase();
    if (combined.includes("reverse") || combined.includes("wrong") || combined.includes("m-pesa")) {
        return "M-Pesa Reversal";
    }
    if (combined.includes("landlord") || combined.includes("rent") || combined.includes("paybill")) {
        return "Landlord / Rent";
    }
    if (combined.includes("loan") || combined.includes("fuliza") || combined.includes("fee")) {
        return "Fake Loan / Fuliza";
    }
    if (combined.includes("job") || combined.includes("interview") || combined.includes("hiring")) {
        return "Fake Job Offer";
    }
    if (combined.includes("pin") || combined.includes("otp") || combined.includes("code")) {
        return "PIN / OTP Phishing";
    }
    if (combined.includes("kcb") || combined.includes("equity") || combined.includes("kra") || combined.includes("safaricom")) {
        return "Bank / KRA / Safaricom";
    }
    return "Other Scam";
}

function categorySlug(label) {
    return label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function Notes({ note, onDelete }) {
    const category = detectCategory(note);
    const badgeClass = `badge-${categorySlug(category)}`;
    const formattedDate = note.created_at
        ? new Date(note.created_at).toLocaleDateString("en-KE", {
              year: "numeric",
              month: "short",
              day: "numeric",
          })
        : "Recent";

    return (
        <article className="report-card">
            <div className="report-card-top">
                <span className={`category-badge ${badgeClass}`}>{category}</span>
                <time className="report-date" dateTime={note.created_at || ""}>
                    {formattedDate}
                </time>
            </div>

            <h4 className="report-title">{note.title}</h4>

            {note.phone_or_till && (
                <p className="report-meta">
                    <strong>Number / Till / Paybill:</strong> {note.phone_or_till}
                </p>
            )}

            <p className="report-content">{note.content}</p>

            <div className="report-card-actions">
                <Link to={`/notes/update/${note.id}`} className="btn-edit">
                    Edit
                </Link>
                <button
                    type="button"
                    className="btn-delete"
                    onClick={() => onDelete(note.id)}
                >
                    Delete
                </button>
            </div>
        </article>
    );
}

export default Notes;