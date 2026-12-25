import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Responsive mobile-first navigation bar showing auth state.
 */
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-emerald-700 text-white"
        : "text-emerald-50 hover:bg-emerald-700/70"
    }`;

  return (
    <header className="sticky top-0 z-10 bg-emerald-800 text-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="text-lg font-bold tracking-tight">
          Bill Samjho
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Menu kholein ya band karein"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-emerald-50 hover:bg-emerald-700 md:hidden"
        >
          <span className="block h-0.5 w-5 bg-current" />
          <span className="mt-1 block h-0.5 w-5 bg-current" />
          <span className="mt-1 block h-0.5 w-5 bg-current" />
        </button>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/upload" className={linkClass}>
                Bill Upload
              </NavLink>
              <span className="px-2 text-sm text-emerald-100">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-emerald-950/60 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-950"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink to="/signup" className={linkClass}>
                Signup
              </NavLink>
            </>
          )}
        </nav>
      </div>

      {/* Mobile navigation dropdown */}
      {menuOpen && (
        <nav className="border-t border-emerald-700 px-4 py-2 md:hidden">
          <div className="flex flex-col gap-1">
            {user ? (
              <>
                <div className="px-3 py-2 text-xs text-emerald-200">
                  Logged in: {user.name}
                </div>
                <NavLink
                  to="/dashboard"
                  className={linkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/upload"
                  className={linkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Bill Upload
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 rounded-lg bg-emerald-950/60 px-3 py-2 text-left text-sm font-medium text-white hover:bg-emerald-950"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={linkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/signup"
                  className={linkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Signup
                </NavLink>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export default Navbar;