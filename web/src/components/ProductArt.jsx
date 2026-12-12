import { useState } from 'react';
import { imageSrc } from '../api';
import { categoryMeta } from '../format';

// Mahsulot rasmi; rasm yo‘q yoki ochilmasa — kategoriya belgisi
export default function ProductArt({ product, size = 'md' }) {
  const [broken, setBroken] = useState(false);
  const meta = categoryMeta(product.category);
  const showImage = product.imageUrl && !broken;

  return (
    <div className={`art art-${size}`} style={{ '--tint': meta.tint }}>
      {showImage ? (
        <img src={imageSrc(product.imageUrl)} alt={product.name} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <span className="art-emoji" role="img" aria-label={product.category}>
          {meta.emoji}
        </span>
      )}
    </div>
  );
}
