import { Link, NavLink } from "react-router-dom";
import "../styles/Layout.css";

function Navbar() {
    return (
        <header className="salama-navbar">
            <div className="salama-navbar-inner">
                <Link to="/" className="salama-brand">
                    <span className="salama-brand-mark" aria-hidden="true">🛡️</span>
                    <span className="salama-brand-text">
                        <strong>Salama</strong>
                        <small>Scam Shield</small>
                    </span>
                </Link>

                <nav className="salama-nav-links" aria-label="Primary navigation">
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            isActive ? "salama-nav-link active" : "salama-nav-link"
                        }
                    >
                        Home
                    </NavLink>
                    <a href="#create-report" className="salama-nav-link">
                        Report Scam
                    </a>
                    <a href="#reports-list" className="salama-nav-link">
                        My Reports
                    </a>
                    <Link to="/logout" className="salama-logout-btn">
                        Logout
                    </Link>
                </nav>
            </div>
        </header>
    );
}

export default Navbar;