import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import Receipt from '../components/Receipt';
import ConfirmButton from '../components/ConfirmButton';

// Savat sahifasi: chek ko‘rinishidagi ro‘yxat (editable — miqdorni o‘zgartirish va o‘chirish mumkin)
export default function Cart() {
  const { cart, clear } = useCart();

  return (
    <div className="cart-page">
      <h1 className="page-title">Savat</h1>

      <Receipt editable />

      <div className="cart-actions">
        <Link to="/" className="btn btn-quiet">
          Xaridni davom ettirish
        </Link>
        {cart.items.length > 0 && (
          <ConfirmButton question="Savatdagi hamma mahsulot olib tashlansinmi?" confirmText="Ha, tozalash" onConfirm={clear}>
            Savatni tozalash
          </ConfirmButton>
        )}
      </div>
    </div>
  );
}
