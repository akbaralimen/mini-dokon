import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import { formatNumber, formatQty, unitOf } from '../format';
import ProductArt from './ProductArt';
import Highlight from './Highlight';

// Katalogdagi bitta mahsulot kartochkasi.
// query — qidiruv so‘zi (nomda sariq bilan belgilanadi)
export default function ProductTile({ product, query = '' }) {
  const { add, quantityOf } = useCart();
  const inCart = quantityOf(product.id);
  const unit = unitOf(product);
  // Omborda qolmagan bo‘lsa — tugmani o‘chiramiz
  const soldOut = product.stock === 0;
  // Ombordagi hammasi allaqachon savatda bo‘lsa — yana qo‘shib bo‘lmaydi
  const limitReached = !soldOut && inCart >= product.stock;

  return (
    <article className={soldOut ? 'tile is-soldout' : 'tile'}>
      <Link to={`/products/${product.id}`} className="tile-art" tabIndex={-1} aria-hidden="true">
        <ProductArt product={product} />
      </Link>

      <div className="tile-body">
        <h3 className="tile-name">
          <Link to={`/products/${product.id}`}>
            <Highlight text={product.name} query={query} />
          </Link>
        </h3>
        <p className="tile-meta">{product.category}</p>

        <p className="price">
          <span className="price-num">{formatNumber(product.price)}</span>
          <span className="price-cur">{unit === 'kg' ? 'so‘m / kg' : 'so‘m'}</span>
        </p>

        <p className={soldOut ? 'stock stock-out' : 'stock'}>
          {soldOut ? 'Tugagan' : `Omborda ${formatQty(product.stock, unit)}`}
          {inCart > 0 && <span className="stock-cart">Savatda {formatQty(inCart, unit)}</span>}
        </p>

        <button
          type="button"
          className="btn btn-primary tile-add"
          disabled={soldOut || limitReached}
          onClick={() => add(product)}
        >
          {soldOut ? 'Tugagan' : limitReached ? 'Hammasi savatda' : 'Savatga qo‘shish'}
        </button>
      </div>
    </article>
  );
}
