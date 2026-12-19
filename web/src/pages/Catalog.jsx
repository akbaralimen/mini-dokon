import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductTile from '../components/ProductTile';
import Receipt from '../components/Receipt';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';

// Bosh sahifa — mahsulotlar katalogi. Qidiruv (?q=) va kategoriya (?cat=) manzil qatorida saqlanadi,
// shuning uchun sahifani yangilasangiz yoki havolani yuborsangiz filtr yo‘qolmaydi.
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('cat') || '';

  const [text, setText] = useState(q);
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const { cart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Kategoriyalar ro‘yxati statistika endpoint'idan olinadi
  useEffect(() => {
    api.stats().then((s) => setCategories(s.categories.map((c) => c.category))).catch(() => {});
  }, []);

  // Qidiruv: yozish to‘xtagandan 300 ms keyin URL yangilanadi (?q=...)
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (text.trim()) next.set('q', text.trim());
      else next.delete('q');
      if (next.toString() !== params.toString()) setParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [text, params, setParams]);

  // URL o‘zgarsa — mahsulotlar backend'dan qayta olinadi (GET /api/products?search=&category=)
  useEffect(() => {
    let alive = true;
    setError('');
    api
      .products({ search: q, category })
      .then((data) => alive && setProducts(data))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [q, category]);

  // Kategoriya tugmasi bosilganda manzilga ?cat=... yoziladi (bo‘sh bo‘lsa — olib tashlanadi)
  const pickCategory = (c) => {
    const next = new URLSearchParams(params);
    if (c) next.set('cat', c);
    else next.delete('cat');
    setParams(next);
  };

  // Qidiruv va kategoriyani tozalash
  const resetFilters = () => {
    setText('');
    setParams({});
  };

  const filtered = q || category;

  return (
    <div className="catalog">
      <div className="catalog-main">
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="search-input" className="search-label">
            Nima kerak?
          </label>
          <div className="search-field">
            <input
              id="search-input"
              type="search"
              placeholder="Masalan: olma, sut yoki choy"
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoComplete="off"
            />
            {text && (
              <button type="button" className="search-clear" onClick={() => setText('')} aria-label="Qidiruvni tozalash">
                ×
              </button>
            )}
          </div>
        </form>

        <div className="chips" role="group" aria-label="Kategoriya">
          <button type="button" className="chip" aria-pressed={!category} onClick={() => pickCategory('')}>
            Hammasi
          </button>
          {categories.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => pickCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        {products && !error && (
          <>
            <p className="result-count">
              {q ? `«${q}» bo‘yicha ` : ''}
              {products.length} dona mahsulot
              {category ? `, «${category}» kategoriyasida` : ''}
            </p>

            {products.length === 0 ? (
              <div className="empty">
                <p>
                  {filtered
                    ? 'Hech narsa topilmadi. Boshqa so‘z bilan qidiring yoki filtrni olib tashlang.'
                    : isAdmin
                      ? 'Katalog hozircha bo‘sh. Birinchi mahsulotni qo‘shing.'
                      : 'Katalog hozircha bo‘sh. Mahsulotlarni administrator qo‘shadi.'}
                </p>
                {filtered ? (
                  <button type="button" className="btn btn-quiet" onClick={resetFilters}>
                    Filtrni tozalash
                  </button>
                ) : (
                  isAdmin && (
                    <Link to="/products/new" className="btn btn-primary">
                      Mahsulot qo‘shish
                    </Link>
                  )
                )}
              </div>
            ) : (
              <div className="grid">
                {products.map((p) => (
                  <ProductTile key={p.id} product={p} query={q} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <aside className="catalog-aside">
        <Receipt />
        {cart.items.length > 0 && (
          <Link to="/cart" className="btn btn-primary btn-block">
            Savatni ochish
          </Link>
        )}
      </aside>
    </div>
  );
}
