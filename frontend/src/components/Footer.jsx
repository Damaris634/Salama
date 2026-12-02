import { Link } from "react-router-dom";
import "../styles/Layout.css";

function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="salama-footer">
            <div className="salama-footer-inner">
                <div className="salama-footer-brand">
                    <strong>Salama Shield</strong>
                    <span>Check before you trust — community scam awareness &amp; reporting.</span>
                </div>

                <div className="salama-footer-meta">
                    <Link to="/">Dashboard</Link>
                    <span>•</span>
                    <span>© {year} Salama</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;