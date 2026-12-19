import { Platform } from 'react-native';
import type { QuantityByUnit, Unit } from './api';

// Veb ilova bilan bir xil ranglar: lojuvard ko‘k, anor qizili, chek qog‘ozi
export const C = {
  page: '#eef2f6',
  surface: '#ffffff',
  ink: '#17233a',
  muted: '#5b6678',
  line: '#d6dce5',
  lapis: '#1d4fc4',
  lapisDeep: '#143b97',
  lapisWash: '#e5ecfb',
  pomegranate: '#b3203f',
  leaf: '#2c7445',
  paper: '#fffef9',
};

// Chek uslubidagi bir xil kenglikdagi shrift
export const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

// 18000 -> "18 000"
export function formatNumber(n: number) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatSum(n: number) {
  return `${formatNumber(n)} so‘m`;
}

// O‘lchov birligi: donalab ('dona') yoki kilogrammlab ('kg')
export const UNITS: Unit[] = ['dona', 'kg'];

// 5, 'kg' -> "5 kg"
export function formatQty(n: number, unit?: string) {
  return `${n} ${unit || 'dona'}`;
}

// { dona: 5, kg: 3 } -> "5 dona, 3 kg" (dona va kg qo‘shib bo‘lmaydi, shuning uchun alohida)
export function formatQuantities(byUnit?: QuantityByUnit) {
  const parts = UNITS.filter((u) => (byUnit?.[u] ?? 0) > 0).map((u) => formatQty(byUnit![u]!, u));
  return parts.length ? parts.join(', ') : '0 dona';
}

const CATEGORIES: Record<string, { emoji: string; tint: string }> = {
  Mevalar: { emoji: '🍎', tint: '#e2f0e3' },
  'Sut mahsulotlari': { emoji: '🥛', tint: '#e3ebf8' },
  'Non va shirinliklar': { emoji: '🥖', tint: '#f5ead6' },
  Ichimliklar: { emoji: '🧃', tint: '#dbefee' },
};

export function categoryMeta(category: string) {
  return CATEGORIES[category] || { emoji: '🛒', tint: '#e9ecf1' };
}

// Chek sanasi: 19.12.2026 08:30
export function receiptDate(d = new Date()) {
  const p = (x: number) => String(x).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
