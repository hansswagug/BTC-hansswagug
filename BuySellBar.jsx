import { useEffect, useState } from 'react';
import { getKlines } from '../api/binance';
import { computeBuySell } from '../utils/indicators';
import { useLanguage } from '../context/LanguageContext';

export default function BuySellBar({ interval = '1h', symbol = 'BTCUSDT' }) {
  const { t } = useLanguage();
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const candles = await getKlines(interval, 300, symbol);
        setData(computeBuySell(candles));
      } catch (e) { console.error(e); }
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [interval, symbol]);

  if (!data) {
    return (
      <div className="card">
        <h2>{t('sentiment.title')}</h2>
        <div className="bs-loading">{t('home.loading')}</div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>{t('sentiment.title')}</h2>
      <div className="bs-bar">
        <div
          className="bs-seg bs-buy"
          style={{ width: `${data.buy}%` }}
        >
          <span className="bs-label">
            {t('sentiment.buy')} {data.buy}%
          </span>
        </div>
        <div
          className="bs-seg bs-sell"
          style={{ width: `${data.sell}%` }}
        >
          <span className="bs-label">
            {t('sentiment.sell')} {data.sell}%
          </span>
        </div>
      </div>
      <p className="bs-hint">{t('sentiment.hint')}</p>
    </div>
  );
}