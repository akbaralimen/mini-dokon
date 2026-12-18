// Vitest: narx, miqdor va sana formatlash funksiyalari testlari
import { describe, expect, test } from 'vitest';
import { categoryMeta, formatNumber, formatQuantities, formatQty, formatSum, receiptDate, unitOf } from './format';

describe('formatNumber / formatSum', () => {
  // \u00A0 — uzilmaydigan probel (narx qatorda bo‘linib ketmasin)
  test('minglar bo‘sh joy bilan ajratiladi', () => {
    expect(formatNumber(18000)).toBe('18\u00A0000');
    expect(formatNumber(1234567)).toBe('1\u00A0234\u00A0567');
    expect(formatNumber(999)).toBe('999');
  });

  test('noto‘g‘ri qiymat 0 bo‘ladi, kasr yaxlitlanadi', () => {
    expect(formatNumber(undefined)).toBe('0');
    expect(formatNumber('abc')).toBe('0');
    expect(formatNumber(1499.6)).toBe('1\u00A0500');
  });

  test('summa so‘mda', () => {
    expect(formatSum(25000)).toBe('25\u00A0000\u00A0so‘m');
  });
});

describe('miqdor va birlik', () => {
  test('birlik berilmasa — dona', () => {
    expect(unitOf({})).toBe('dona');
    expect(unitOf({ unit: 'kg' })).toBe('kg');
    expect(formatQty(3)).toBe('3 dona');
  });

  test('dona va kg alohida ko‘rsatiladi', () => {
    expect(formatQuantities({ dona: 5, kg: 3 })).toBe('5 dona, 3 kg');
    expect(formatQuantities({ kg: 2 })).toBe('2 kg');
    expect(formatQuantities({})).toBe('0 dona');
  });
});

describe('categoryMeta va receiptDate', () => {
  test('noma’lum kategoriya uchun standart belgi', () => {
    expect(categoryMeta('Mevalar').emoji).toBe('🍎');
    expect(categoryMeta('Yo‘q kategoriya').emoji).toBe('🛒');
  });

  test('chek sanasi DD.MM.YYYY HH:MM ko‘rinishida', () => {
    expect(receiptDate(new Date(2026, 11, 1, 9, 5))).toBe('01.12.2026 09:05');
  });
});
