import { Link } from 'react-router-dom';

// Noma’lum manzil ochilganda ko‘rinadigan sahifa (404)
export default function NotFound() {
  return (
    <div className="empty">
      <h1 className="page-title">Sahifa topilmadi</h1>
      <p>Bunday manzil yo‘q. Katalogdan davom eting.</p>
      <Link to="/" className="btn btn-primary">
        Katalogga o‘tish
      </Link>
    </div>
  );
}
