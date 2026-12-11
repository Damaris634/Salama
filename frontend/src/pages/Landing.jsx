import { Link } from "react-router-dom";
import ShieldLogo from "../components/ShieldLogo";
import "../styles/Landing.css";

function Landing() {
    const marqueePhrase = "Kenya's Community Scam Defense";

    return (
        <div className="landing-page">
            <header className="landing-header">
                <div className="landing-header-inner">
                    <Link to="/" className="landing-brand">
                        <ShieldLogo size={26} />
                        <span>Salama Shield</span>
                    </Link>

                    <div className="landing-header-actions">
                        <Link to="/dashboard" className="landing-btn-primary">
                            Go to Dashboard
                        </Link>
                    </div>
                </div>
            </header>

            <main className="landing-main">
                <section className="landing-hero">
                    <div
                        className="landing-marquee"
                        role="region"
                        aria-label="Community scam defense banner"
                    >
                        <div className="landing-marquee-track">
                            <span className="landing-marquee-item">{marqueePhrase}</span>
                            <span className="landing-marquee-item" aria-hidden="true">
                                {marqueePhrase}
                            </span>
                            <span className="landing-marquee-item" aria-hidden="true">
                                {marqueePhrase}
                            </span>
                            <span className="landing-marquee-item" aria-hidden="true">
                                {marqueePhrase}
                            </span>
                        </div>
                    </div>

                    <h1 className="landing-title">
                        Detect Messaging Scams.
                        <br />
                        <span>Protect Your Transfers.</span>
                    </h1>

                    <p className="landing-subtitle">
                        Salama Shield combines machine learning analysis with crowdsourced
                        community reports to flag fraudulent M-Pesa reversals, fake landlord tills,
                        and SMS phishing in real time.
                    </p>

                    <div className="landing-cta-wrap">
                        <Link to="/dashboard" className="landing-cta-btn">
                            Access Security Dashboard &rarr;
                        </Link>
                    </div>
                </section>

                <section className="landing-features" aria-label="What Salama Shield does">
                    <div className="landing-feature-card">
                        <h2>AI Message Scanning</h2>
                        <p>
                            Analyze suspicious SMS, WhatsApp, and payment texts for urgency,
                            phishing hooks, and high-risk patterns before you respond.
                        </p>
                    </div>

                    <div className="landing-feature-card">
                        <h2>Number &amp; Paybill Lookup</h2>
                        <p>
                            Check phone numbers, tills, and paybills against reported fraud
                            entries before sending money or sharing details.
                        </p>
                    </div>

                    <div className="landing-feature-card">
                        <h2>Community Scam Reports</h2>
                        <p>
                            Log fraudulent reversals, fake loans, and impersonation attempts to
                            help warn others across the community.
                        </p>
                    </div>
                </section>
            </main>

            <footer className="landing-footer">
                <div className="landing-footer-inner">
                    <div className="landing-footer-brand">
                        <ShieldLogo size={22} />
                        <span>Salama Shield</span>
                    </div>

                    <p className="landing-footer-copy">
                        &copy; {new Date().getFullYear()} Salama Shield. Kenya&apos;s Community Scam Defense.
                    </p>

                    <nav className="landing-footer-links" aria-label="Footer navigation">
                        <Link to="/dashboard">Dashboard</Link>
                        <Link to="/login">Sign In</Link>
                        <Link to="/register">Register</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

export default Landing;