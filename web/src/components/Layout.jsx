import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { formatSum } from '../format';

export default function Layout() {
  const { cart, toast } = useCart();
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">M</span>
          Mini-do‘kon
        </Link>

        <nav className="nav" aria-label="Asosiy menyu">
          <NavLink to="/" end>Katalog</NavLink>
          {user.role === 'admin' && <NavLink to="/products/new">Mahsulot qo‘shish</NavLink>}
          <NavLink to="/stats">Statistika</NavLink>
        </nav>

        <NavLink to="/cart" className="cart-pill" aria-label={`Savat: ${cart.items.length} xil mahsulot, ${formatSum(cart.totalPrice)}`}>
          <span>Savat</span>
          <span className="cart-pill-count">{cart.items.length}</span>
          <span className="cart-pill-sum">{formatSum(cart.totalPrice)}</span>
        </NavLink>

        <div className="user-box">
          <span className="user-name" title={`Siz kirgansiz: ${user.username}`}>{user.username}</span>
          <button type="button" className="btn btn-quiet btn-sm" onClick={logout}>
            Chiqish
          </button>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div key={toast.key} className={`toast toast-${toast.kind}`}>
            {toast.text}
          </div>
        )}
      </div>
    </div>
  );
}
