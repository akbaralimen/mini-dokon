import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { formatQuantities, formatSum } from '../format';
import { useCart } from '../CartContext';

// Statistika sahifasi: mahsulotlar soni, tugaganlari, kategoriyalar va savat haqida
export default function Stats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const { cart } = useCart();

  // Savat o‘zgarsa, statistika ham qayta olinadi
  useEffect(() => {
    api.stats().then(setStats).catch((e) => setError(e.message));
  }, [cart]);

  if (error) return <div className="alert" role="alert">{error}</div>;
  if (!stats) return <p className="loading">Yuklanmoqda…</p>;

  return (
    <div className="stats-page">
      <h1 className="page-title">Statistika</h1>

      <dl className="stats-figures">
        <div>
          <dt>Katalogdagi mahsulotlar</dt>
          <dd>{stats.productCount}</dd>
        </div>
        <div>
          <dt>Tugagan mahsulotlar</dt>
          <dd className={stats.outOfStockCount ? 'is-alert' : ''}>{stats.outOfStockCount}</dd>
        </div>
        <div>
          <dt>Kategoriyalar</dt>
          <dd>{stats.categoryCount}</dd>
        </div>
        <div>
          <dt>Savatda</dt>
          <dd>
            {formatQuantities(stats.cart.quantityByUnit)}
            <small>{formatSum(stats.cart.totalPrice)}</small>
          </dd>
        </div>
      </dl>

      <h2 className="section-title">Kategoriyalar bo‘yicha</h2>
      <table className="stats-table">
        <thead>
          <tr>
            <th scope="col">Kategoriya</th>
            <th scope="col">Mahsulotlar soni</th>
          </tr>
        </thead>
        <tbody>
          {stats.categories.map((c) => (
            <tr key={c.category}>
              <td>
                <Link to={`/?cat=${encodeURIComponent(c.category)}`}>{c.category}</Link>
              </td>
              <td>{c.count} dona</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
