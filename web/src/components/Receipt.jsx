import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import { formatNumber, formatQuantities, receiptDate, unitOf } from '../format';
import Stepper from './Stepper';

// Axlat qutisi belgisi (rangi tugmaning rangidan olinadi)
function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6 7l.9 12.2A2 2 0 0 0 8.9 21h6.2a2 2 0 0 0 2-1.8L18 7" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

// Savat — do‘kon cheki ko‘rinishida. editable=true bo‘lsa, miqdorni o‘zgartirish va o‘chirish mumkin
export default function Receipt({ editable = false }) {
  const { cart, loaded, lastAddedId, setQuantity, remove } = useCart();

  return (
    <div className="receipt-shadow">
    <section className="receipt" aria-label="Savat cheki">
      <header className="receipt-head">
        <strong>Mini-do‘kon</strong>
        <span>Savat cheki</span>
        <span>{receiptDate()}</span>
      </header>

      <hr className="receipt-rule" />

      {loaded && cart.items.length === 0 ? (
        <p className="receipt-empty">
          Savat bo‘sh. Katalogdan mahsulot tanlab, «Savatga qo‘shish» tugmasini bosing.
        </p>
      ) : (
        <ul className="receipt-lines">
          {cart.items.map((item) => (
            <li key={item.id} className={item.id === lastAddedId ? 'receipt-line is-new' : 'receipt-line'}>
              <Link to={`/products/${item.productId}`} className="receipt-name">
                {item.product.name}
              </Link>
              <div className="receipt-calc">
                <span>
                  {item.quantity} {unitOf(item.product)} × {formatNumber(item.product.price)}
                </span>
                <span className="receipt-sub">{formatNumber(item.subtotal)}</span>
              </div>
              {editable && (
                <div className="receipt-edit">
                  <Stepper
                    label={`${item.product.name} miqdori`}
                    value={item.quantity}
                    unit={unitOf(item.product)}
                    max={item.product.stock}
                    onChange={(q) => setQuantity(item, q)}
                  />
                  {item.quantity >= item.product.stock && (
                    <span className="receipt-note">Omborda boshqa qolmadi</span>
                  )}
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => remove(item)}
                    title="Savatdan olib tashlash"
                    aria-label={`${item.product.name} — savatdan olib tashlash`}
                  >
                    <TrashIcon />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <hr className="receipt-rule" />

      <dl className="receipt-totals">
        <div>
          <dt>Mahsulotlar soni</dt>
          <dd>{formatQuantities(cart.quantityByUnit)}</dd>
        </div>
        <div className="receipt-grand">
          <dt>Jami</dt>
          <dd>{formatNumber(cart.totalPrice)} so‘m</dd>
        </div>
      </dl>
    </section>
    </div>
  );
}
