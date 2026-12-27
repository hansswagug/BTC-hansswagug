import { useEffect, useState } from 'react';
import { getKlines } from '../api/binance';
import { computeIndicators } from '../utils/indicators';
import { useLanguage } from '../context/LanguageContext';

function computeSignal(ind, t) {
  const { lastRSI, lastSMA20, lastSMA50, lastMACD } = ind;
  if (!lastRSI || !lastSMA20 || !lastSMA50) {
    return { text: t('signal.neutral'), color: 'var(--text-secondary)', reason: t('signal.insufficient') };
  }
  const hist = (lastMACD?.MACD ?? 0) - (lastMACD?.signal ?? 0);
  if (lastRSI < 30 && lastSMA20 > lastSMA50 && hist > 0) {
    return { text: t('signal.strongUp'), color: 'var(--green)', reason: t('signal.reasonStrongUp') };
  }
  if (lastRSI > 70 && lastSMA20 < lastSMA50 && hist < 0) {
    return { text: t('signal.strongDown'), color: 'var(--red)', reason: t('signal.reasonStrongDown') };
  }
  if (lastSMA20 > lastSMA50) return { text: t('signal.uptrend'), color: 'var(--green)', reason: t('signal.reasonUp') };
  if (lastSMA20 < lastSMA50) return { text: t('signal.downtrend'), color: 'var(--red)', reason: t('signal.reasonDown') };
  return { text: t('signal.neutral'), color: 'var(--text-secondary)', reason: t('signal.reasonNeutral') };
}

export default function SignalCard({ interval = '1h', symbol = 'BTCUSDT' }) {
  const { t } = useLanguage();
  const [signal, setSignal] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const candles = await getKlines(interval, 300, symbol);
        setSignal(computeSignal(computeIndicators(candles), t));
      } catch (e) { console.error(e); }
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [interval, symbol, t]);

  if (!signal) return <div className="card"><h2>{t('home.signal')}</h2><p style={{color: 'var(--text-secondary)'}}>{t('home.loading')}</p></div>;

  return (
    <div className="card">
      <h2>{t('home.signal')}</h2>
      <div className="signal" style={{ color: signal.color }}>{signal.text}</div>
      <p className="reason">{signal.reason}</p>
    </div>
  );
}