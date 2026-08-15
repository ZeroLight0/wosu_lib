import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { BookIcon, MoonIcon, SunIcon } from "./icons";

function HomeAnchorLink({ hash, children }: { hash: string; children: string }) {
  const location = useLocation();
  const isHome = location.pathname === "/";
  return (
    <Link
      to={`/${hash}`}
      className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap"
      onClick={(e) => {
        if (isHome) {
          e.preventDefault();
          document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
        }
      }}
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const { lines } = useCart();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <header className="sticky top-0 z-20 bg-surface/90 backdrop-blur border-b border-border">
      <nav className="mx-auto max-w-6xl px-4 py-3.5 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white">
            <BookIcon className="w-4.5 h-4.5" width={18} height={18} />
          </span>
          <span className="text-lg">
            <span className="font-extrabold text-ink">RSU</span> <span className="font-medium text-muted">Smart Library</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          <HomeAnchorLink hash="#features">Features</HomeAnchorLink>
          <HomeAnchorLink hash="#how-it-works">How It Works</HomeAnchorLink>
          <Link to="/catalogue" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap">
            Catalogue
          </Link>
          <Link to="/store" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap">
            Store
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <Link to="/cart" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap hidden sm:inline">
              Cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </Link>
          )}
          {user?.role === "member" && (
            <>
              <Link to="/me/loans" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap hidden sm:inline">
                My Loans
              </Link>
              <Link to="/me/profile" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap hidden sm:inline">
                Profile
              </Link>
            </>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="text-sm text-muted hover:text-ink transition-colors whitespace-nowrap hidden sm:inline">
              Admin
            </Link>
          )}

          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-muted hover:text-ink transition-colors"
          >
            {theme === "dark" ? <SunIcon width={16} height={16} /> : <MoonIcon width={16} height={16} />}
          </button>

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-ink hover:border-primary/50 transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm font-semibold text-white shadow-sm shadow-primary/20 hover:brightness-110 transition-all whitespace-nowrap"
              >
                Get Started
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-ink hover:border-primary/50 transition-colors whitespace-nowrap"
            >
              Log out
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
