import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar({ username }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <header className="salama-nav">
            <div className="nav-container">
                {/* Brand Logo & Name */}
                <Link to="/dashboard" className="nav-brand">
                    <span className="brand-shield" aria-hidden="true">🛡️</span>
                    <div className="brand-text">
                        <span className="brand-title">Salama</span>
                        <span className="brand-subtitle">Scam Shield</span>
                    </div>
                </Link>

                {/* Dashboard Quick Navigation Links */}
                <nav className="nav-menu" aria-label="Dashboard navigation">
                    <a href="#check-message" className="nav-link">Check Message</a>
                    <a href="#number-lookup" className="nav-link">Number Lookup</a>
                    <a href="#create-report" className="nav-link">Report Scam</a>
                    <a href="#reports-list" className="nav-link">View Reports</a>
                </nav>

                {/* User Info & Actions */}
                <div className="nav-user-actions">
                    <Link to="/" className="btn-landing-link" title="View Public Landing Page">
                        Main Site
                    </Link>
                    <button type="button" onClick={handleLogout} className="btn-logout">
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Navbar;