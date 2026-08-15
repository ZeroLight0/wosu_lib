import { Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { HomePage } from "./pages/HomePage";
import { CataloguePage } from "./pages/CataloguePage";
import { BookDetailPage } from "./pages/BookDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { StorePage } from "./pages/StorePage";
import { CartPage } from "./pages/CartPage";
import { DashboardLayout } from "./pages/member/DashboardLayout";
import { DashboardOverviewPage } from "./pages/member/DashboardOverviewPage";
import { MyLoansPage } from "./pages/member/MyLoansPage";
import { ProfilePage } from "./pages/member/ProfilePage";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminBooksPage } from "./pages/admin/AdminBooksPage";
import { AdminLoansPage } from "./pages/admin/AdminLoansPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminReportsPage } from "./pages/admin/AdminReportsPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";

/** /me/profile is a legacy path; send each role to its own dashboard's Profile tab. */
function ProfileRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.role === "admin" ? "/admin/profile" : "/dashboard/profile"} replace />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogue" element={<CataloguePage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/store" element={<StorePage />} />

        {/* Old standalone paths now live inside the member dashboard. */}
        <Route path="/cart" element={<Navigate to="/dashboard/cart" replace />} />
        <Route path="/me/loans" element={<Navigate to="/dashboard/loans" replace />} />
        <Route path="/me/profile" element={<ProfileRedirect />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="member">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverviewPage />} />
          <Route path="loans" element={<MyLoansPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminBooksPage />} />
          <Route path="loans" element={<AdminLoansPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </div>
  );
}
