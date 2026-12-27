import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LivePrice from '../components/LivePrice';
import BuySellBar from '../components/BuySellBar';
import PriceChart from '../components/PriceChart';
import Indicators from '../components/Indicators';
import SignalCard from '../components/SignalCard';
import AICommentary from '../components/AICommentary';
import CoinCard from '../components/CoinCard';
import Icon from '../components/Icons';
import { getTopCoins, subscribeAllMiniTickers } from '../api/binance';
import { useLanguage } from '../context/LanguageContext';

export default function Home() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [coins, setCoins] = useState([]);

  // جلب أولي
  useEffect(() => {
    getTopCoins(8).then(setCoins).catch(console.error);
  }, []);

  // WebSocket: تحديث شبكة العملات لحظيًا
  useEffect(() => {
    const unsub = subscribeAllMiniTickers((map) => {
      setCoins((prev) =>
        prev.map((c) => {
          const tick = map[c.pair];
          if (!tick) return c;
          return {
            ...c,
            price: tick.price,
            change: tick.changePercent,
          };
        })
      );
    });
    return unsub;
  }, []);

  return (
    <div className="page-enter">
      {/* 1. شبكة العملات في الأعلى */}
      <div className="card">
        <div className="home-grid-header">
          <h2 style={{ margin: 0 }}>{t('home.topCoins')}</h2>
          <Link to="/markets" className="view-all-link">
            {t('home.viewAll')}
            <Icon name="arrowLeft" size={14} />
          </Link>
        </div>
        <div className="coin-grid">
          {coins.map((c) => (
            <CoinCard
              key={c.symbol}
              coin={c}
              onClick={() => navigate(`/coin/${c.symbol}`)}
            />
          ))}
        </div>
      </div>

      {/* 2. صندوق الأسعار المتحركة */}
      <LivePrice />

      {/* 3. الإشارة */}
      <SignalCard interval="1h" symbol="BTCUSDT" />

      {/* 4. المخطط */}
      <PriceChart interval="1h" symbol="BTCUSDT" />

      {/* 5. BUY / SELL */}
      <BuySellBar interval="1h" symbol="BTCUSDT" />

      {/* 6. المؤشرات */}
      <Indicators interval="1h" symbol="BTCUSDT" />

      {/* 7. تحليل AI */}
      <AICommentary interval="1h" symbol="BTCUSDT" />
    </div>
  );
}