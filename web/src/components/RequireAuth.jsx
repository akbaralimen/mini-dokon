import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

// Kirmagan foydalanuvchini kirish sahifasiga yuboradi; kirgach, ochmoqchi bo‘lgan sahifasiga qaytaradi.
// role berilsa (masalan, "admin"), boshqa rol egalari bosh sahifaga qaytariladi. Asosiy himoya baribir serverda (403).
export default function RequireAuth({ role }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <p className="auth-loading" role="status">Yuklanmoqda…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}
