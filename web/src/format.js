// 18000 -> "18 000" (bo‘sh joy uzilmaydigan probel bilan)
export function formatNumber(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatSum(n) {
  return `${formatNumber(n)} so‘m`;
}

// O‘lchov birligi: donalab ('dona') yoki kilogrammlab ('kg')
export const UNITS = ['dona', 'kg'];
export const unitOf = (product) => product?.unit || 'dona';

// 5, 'kg' -> "5 kg"
export function formatQty(n, unit) {
  return `${n} ${unit || 'dona'}`;
}

// { dona: 5, kg: 3 } -> "5 dona, 3 kg" (dona va kg qo‘shib bo‘lmaydi, shuning uchun alohida)
export function formatQuantities(byUnit) {
  const parts = UNITS.filter((u) => byUnit?.[u] > 0).map((u) => formatQty(byUnit[u], u));
  return parts.length ? parts.join(', ') : '0 dona';
}

// Rasm bo‘lmasa, kategoriya belgisi va rangi ko‘rsatiladi
const CATEGORIES = {
  Mevalar: { emoji: '🍎', tint: '#E2F0E3' },
  'Sut mahsulotlari': { emoji: '🥛', tint: '#E3EBF8' },
  'Non va shirinliklar': { emoji: '🥖', tint: '#F5EAD6' },
  Ichimliklar: { emoji: '🧃', tint: '#DBEFEE' },
};

export function categoryMeta(category) {
  return CATEGORIES[category] || { emoji: '🛒', tint: '#E9ECF1' };
}

// Chek sanasi: 11.12.2026 14:05
export function receiptDate(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
