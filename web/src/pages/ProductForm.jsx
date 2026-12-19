import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';
import { UNITS, formatNumber } from '../format';
import ProductArt from '../components/ProductArt';

const EMPTY = { name: '', price: '', unit: 'dona', category: '', stock: '', imageUrl: '', description: '' };

// Bitta forma ikki ish uchun: /products/new (qo‘shish) va /products/:id/edit (tahrirlash)
export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { notify, refresh } = useCart();

  // form — maydonlar matn ko‘rinishida saqlanadi; yuborishdan oldin songa aylantiriladi
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    // Mavjud kategoriyalar — maydonda tayyor takliflar sifatida chiqadi
    api.stats().then((s) => setCategories(s.categories.map((c) => c.category))).catch(() => {});
  }, []);

  useEffect(() => {
    // Yangi mahsulot — bo‘sh forma; tahrirlashda — mahsulotni serverdan olib, formani to‘ldiramiz
    if (!editing) {
      setForm(EMPTY);
      return;
    }
    setLoading(true);
    api
      .product(id)
      .then((p) =>
        setForm({
          name: p.name,
          price: String(p.price),
          unit: p.unit || 'dona',
          category: p.category,
          stock: String(p.stock),
          imageUrl: p.imageUrl || '',
          description: p.description || '',
        }),
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, editing]);

  // Bitta maydon o‘zgarganda faqat o‘sha maydon yangilanadi: onChange={set('name')}
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // «Saqlash» bosilganda: ma’lumotni serverga yuboradi (tahrirlashda PUT, yangisida POST)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const payload = {
      name: form.name,
      price: Number(form.price),
      unit: form.unit,
      category: form.category.trim() || undefined,
      stock: form.stock === '' ? 0 : Number(form.stock),
      imageUrl: form.imageUrl,
      description: form.description,
    };

    try {
      const saved = editing ? await api.replaceProduct(id, payload) : await api.createProduct(payload);
      if (editing) await refresh(); // narx o‘zgargan bo‘lsa, savat jami ham yangilanadi
      notify(editing ? 'O‘zgarishlar saqlandi' : `«${saved.name}» katalogga qo‘shildi`);
      navigate(`/products/${saved.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="loading">Yuklanmoqda…</p>;

  // Forma ustidagi jonli ko‘rinish (preview) uchun vaqtinchalik mahsulot
  const preview = { ...form, category: form.category || 'Boshqa', imageUrl: form.imageUrl.trim() };

  return (
    <div className="form-page">
      <Link to={editing ? `/products/${id}` : '/'} className="back">
        {editing ? 'Mahsulot sahifasi' : 'Katalog'}
      </Link>
      <h1 className="page-title">{editing ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h1>

      <div className="form-grid">
        <form className="form" onSubmit={handleSubmit} noValidate={false}>
          <label className="field">
            <span>Nomi</span>
            <input value={form.name} onChange={set('name')} required placeholder="Masalan: Olma" />
          </label>

          <fieldset className="field unit-field">
            <legend>Nimada sotiladi</legend>
            <div className="unit-choice">
              {UNITS.map((u) => (
                <label key={u} className={form.unit === u ? 'unit-option is-on' : 'unit-option'}>
                  <input type="radio" name="unit" value={u} checked={form.unit === u} onChange={set('unit')} />
                  {u === 'kg' ? 'Kilogrammlab (kg)' : 'Donalab (dona)'}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field-row">
            <label className="field">
              <span>{form.unit === 'kg' ? 'Narxi, 1 kg uchun, so‘m' : 'Narxi, so‘m'}</span>
              <input type="number" inputMode="numeric" min="1" step="1" value={form.price} onChange={set('price')} required />
            </label>
            <label className="field">
              <span>Omborda, {form.unit}</span>
              <input type="number" inputMode="numeric" min="0" step="1" value={form.stock} onChange={set('stock')} placeholder="0" />
            </label>
          </div>

          <label className="field">
            <span>Kategoriya</span>
            <input list="category-list" value={form.category} onChange={set('category')} placeholder="Tanlang yoki yangisini yozing" />
            <datalist id="category-list">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <label className="field">
            <span>Rasm havolasi (ixtiyoriy)</span>
            <input value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://... yoki /images/olma.png" />
          </label>

          <label className="field">
            <span>Tavsif (ixtiyoriy)</span>
            <textarea rows="3" value={form.description} onChange={set('description')} />
          </label>

          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saqlanmoqda…' : editing ? 'O‘zgarishlarni saqlash' : 'Katalogga qo‘shish'}
            </button>
            <Link to={editing ? `/products/${id}` : '/'} className="btn btn-quiet">
              Bekor qilish
            </Link>
          </div>
        </form>

        <aside className="form-preview" aria-label="Katalogda shunday ko‘rinadi">
          <p className="hint">Katalogda shunday ko‘rinadi</p>
          <div className="tile">
            <ProductArt product={preview} />
            <div className="tile-body">
              <h3 className="tile-name">{form.name || 'Mahsulot nomi'}</h3>
              <p className="tile-meta">{preview.category}</p>
              <p className="price">
                <span className="price-num">{formatNumber(form.price)}</span>
                <span className="price-cur">{form.unit === 'kg' ? 'so‘m / kg' : 'so‘m'}</span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
