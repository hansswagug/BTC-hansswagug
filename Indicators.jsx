import { useEffect, useState } from 'react';
import { getKlines } from '../api/binance';
import { computeIndicators } from '../utils/indicators';
import { useLanguage } from '../context/LanguageContext';

export default function Indicators({ interval = '1h', symbol = 'BTCUSDT' }) {
  const { t } = useLanguage();
  const [ind, setInd] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const candles = await getKlines(interval, 300, symbol);
        setInd(computeIndicators(candles));
      } catch (e) { console.error(e); }
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [interval, symbol]);

  if (!ind) return <div className="card"><h2>{t('home.indicators')}</h2><p style={{color: 'var(--text-secondary)'}}>{t('home.loading')}</p></div>;

  const rsiColor = ind.lastRSI < 30 ? 'var(--green)' : ind.lastRSI > 70 ? 'var(--red)' : 'var(--text-primary)';

  return (
    <div className="card">
      <h2>{t('home.indicators')}</h2>
      <div className="ind-grid">
        <div><span>RSI (14)</span><strong style={{ color: rsiColor }}>{ind.lastRSI?.toFixed(2)}</strong></div>
        <div><span>SMA 20</span><strong>${ind.lastSMA20?.toFixed(2)}</strong></div>
        <div><span>SMA 50</span><strong>${ind.lastSMA50?.toFixed(2)}</strong></div>
        <div><span>MACD</span><strong>{ind.lastMACD?.MACD?.toFixed(2)}</strong></div>
        <div><span>Signal</span><strong>{ind.lastMACD?.signal?.toFixed(2)}</strong></div>
      </div>
    </div>
  );
}