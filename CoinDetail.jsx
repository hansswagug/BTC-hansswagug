import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicker, coinIconUrl } from '../api/binance';
import PriceChart from '../components/PriceChart';
import SignalCard from '../components/SignalCard';
import BuySellBar from '../components/BuySellBar';
import Indicators from '../components/Indicators';
import AICommentary from '../components/AICommentary';
import Icon from '../components/Icons';
import { useLanguage } from '../context/LanguageContext';

export default function CoinDetail() {
  const { symbol } = useParams();
  const pair = `${symbol}USDT`;
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [info, setInfo] = useState(null);
  const [iconError, setIconError] = useState(false);

  useEffect(() => {
    setInfo(null);
    setIconError(false);
    const load = () => getTicker(pair).then(setInfo).catch(console.error);
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [pair]);

  const positive = info ? parseFloat(info.priceChangePercent) >= 0 : true;

  return (
    <div className="page-enter">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <Icon name="arrowLeft" size={16} />
        {t('coin.back')}
      </button>

      <div className="coin-header">
        <div className="coin-icon-wrap">
          {!iconError ? (
            <img
              src={coinIconUrl(symbol)}
              alt={symbol}
              className="coin-icon"
              onError={() => setIconError(true)}
            />
          ) : (
            <span className="coin-fallback">{symbol[0]}</span>
          )}
        </div>
        <div className="coin-header-info">
          <div className="coin-header-symbol">{symbol}/USDT</div>
          {info && (
            <div className="coin-header-price">
              ${parseFloat(info.lastPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
              {' · '}
              <span style={{ color: positive ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>
                {positive ? '+' : ''}{parseFloat(info.priceChangePercent).toFixed(2)}%
              </span>
            </div>
          )}
        </div>
        {info && (
          <Icon
            name={positive ? 'trendUp' : 'trendDown'}
            size={28}
            className={`coin-arrow ${positive ? 'up' : 'down'}`}
          />
        )}
      </div>

      <SignalCard interval="1h" symbol={pair} />
      <PriceChart interval="1h" symbol={pair} />
      <BuySellBar interval="1h" symbol={pair} />
      <Indicators interval="1h" symbol={pair} />
      <AICommentary interval="1h" symbol={pair} />
    </div>
  );
}