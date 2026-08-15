import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { lines } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
      <nav className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="font-semibold text-lg text-slate-900">
          WOSU Library
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-slate-600 hover:text-slate-900">
            Catalogue
          </Link>
          <Link to="/store" className="text-slate-600 hover:text-slate-900">
            Store
          </Link>
          {user && (
            <Link to="/cart" className="text-slate-600 hover:text-slate-900">
              Cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </Link>
          )}

          {!user && (
            <>
              <Link to="/login" className="text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
              >
                Register
              </Link>
            </>
          )}

          {user?.role === "member" && (
            <>
              <Link to="/me/loans" className="text-slate-600 hover:text-slate-900">
                My Loans
              </Link>
              <Link to="/me/profile" className="text-slate-600 hover:text-slate-900">
                Profile
              </Link>
            </>
          )}

          {user?.role === "admin" && (
            <Link to="/admin" className="text-slate-600 hover:text-slate-900">
              Admin
            </Link>
          )}

          {user && (
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              Logout ({user.username})
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
