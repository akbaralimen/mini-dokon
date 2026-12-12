import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { formatNumber, formatQty, unitOf } from '../format';
import ProductArt from '../components/ProductArt';
import Stepper from '../components/Stepper';
import ConfirmButton from '../components/ConfirmButton';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, quantityOf, notify, refresh } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setProduct(null);
    setError('');
    setQty(1);
    api.product(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <div className="page-narrow">
        <div className="alert" role="alert">{error}</div>
        <Link to="/" className="btn btn-quiet">Katalogga qaytish</Link>
      </div>
    );
  }
  if (!product) return <p className="loading">Yuklanmoqda…</p>;

  const unit = unitOf(product);
  const inCart = quantityOf(product.id);
  const available = Math.max(product.stock - inCart, 0);

  const handleAdd = async () => {
    if (await add(product, qty)) setQty(1);
  };

  const handleDelete = async () => {
    try {
      await api.deleteProduct(product.id);
      await refresh(); // savatdagi qator ham o‘chadi (onDelete: Cascade)
      notify(`«${product.name}» o‘chirildi`);
      navigate('/');
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  return (
    <div className="detail">
      <Link to="/" className="back">Katalog</Link>

      <div className="detail-grid">
        <ProductArt product={product} size="lg" />

        <div className="detail-info">
          <p className="tile-meta">{product.category}</p>
          <h1 className="detail-title">{product.name}</h1>

          <p className="price price-lg">
            <span className="price-num">{formatNumber(product.price)}</span>
            <span className="price-cur">{unit === 'kg' ? 'so‘m / kg' : 'so‘m'}</span>
          </p>

          {product.description && <p className="detail-desc">{product.description}</p>}

          <p className={product.stock === 0 ? 'stock stock-out' : 'stock'}>
            {product.stock === 0 ? 'Tugagan' : `Omborda ${formatQty(product.stock, unit)}`}
            {inCart > 0 && <span className="stock-cart">Savatda {formatQty(inCart, unit)}</span>}
          </p>

          {available > 0 ? (
            <div className="buy-row">
              <Stepper label="Miqdor" value={qty} max={available} unit={unit} onChange={setQty} />
              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                Savatga qo‘shish
              </button>
            </div>
          ) : (
            product.stock > 0 && <p className="hint">Ombordagi hamma mahsulot savatingizda.</p>
          )}

          {user?.role === 'admin' && (
            <div className="detail-admin">
              <Link to={`/products/${product.id}/edit`} className="btn btn-quiet">
                Tahrirlash
              </Link>
              <ConfirmButton question="Mahsulot o‘chirilsinmi?" confirmText="Ha, o‘chirish" onConfirm={handleDelete}>
                O‘chirish
              </ConfirmButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
