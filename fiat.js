// open.er-api.com: مجاني، بدون مفتاح، يدعم +160 عملة ورقية
let cache = null;
let cacheTime = 0;
const CACHE_MS = 5 * 60 * 1000; // 5 دقائق

export async function getFiatRates() {
  const now = Date.now();
  if (cache && now - cacheTime < CACHE_MS) return cache;

  const res = await fetch('https://open.er-api.com/v6/latest/USD');
  if (!res.ok) throw new Error('Fiat rates error');
  const data = await res.json();
  if (data.result !== 'success') throw new Error('Fiat rates failed');

  // data.rates: { EUR: 0.92, MAD: 10.05, GBP: 0.79, ... }
  cache = data.rates;
  cacheTime = now;
  return cache;
}

// أسماء شائعة لعرضها بشكل أجمل (اختياري)
export const FIAT_NAMES = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  JPY: 'Japanese Yen',
  MAD: 'Moroccan Dirham',
  AED: 'UAE Dirham',
  SAR: 'Saudi Riyal',
  EGP: 'Egyptian Pound',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  CHF: 'Swiss Franc',
  CNY: 'Chinese Yuan',
  DZD: 'Algerian Dinar',
  TND: 'Tunisian Dinar',
  QAR: 'Qatari Riyal',
  KWD: 'Kuwaiti Dinar',
  BHD: 'Bahraini Dinar',
  OMR: 'Omani Rial',
  JOD: 'Jordanian Dinar',
  LBP: 'Lebanese Pound',
  IQD: 'Iraqi Dinar',
  LYD: 'Libyan Dinar',
  RUB: 'Russian Ruble',
  INR: 'Indian Rupee',
  TRY: 'Turkish Lira',
  BRL: 'Brazilian Real',
  KRW: 'South Korean Won',
  MXN: 'Mexican Peso',
  ZAR: 'South African Rand',
};