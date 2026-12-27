import { useState } from 'react';
import { coinIconUrl } from '../api/binance';
import Icon from './Icons';

export default function CoinCard({ coin, onClick }) {
  const [iconError, setIconError] = useState(false);
  const positive = coin.change >= 0;

  return (
    <button className="coin-card" onClick={onClick} type="button">
      <div className="coin-left">
        <div className="coin-icon-wrap">
          {!iconError ? (
            <img
              src={coinIconUrl(coin.symbol)}
              alt={coin.symbol}
              className="coin-icon"
              onError={() => setIconError(true)}
              loading="lazy"
            />
          ) : (
            <span className="coin-fallback">{coin.symbol[0]}</span>
          )}
        </div>
        <div className="coin-names">
          <div className="coin-symbol">{coin.symbol}</div>
          <div className="coin-price">
            ${coin.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
          </div>
        </div>
      </div>
      <div className="coin-right">
        <span className={`coin-change ${positive ? 'up' : 'down'}`}>
          {positive ? '+' : ''}{coin.change.toFixed(2)}%
        </span>
        <Icon
          name={positive ? 'trendUp' : 'trendDown'}
          size={18}
          className={`coin-arrow ${positive ? 'up' : 'down'}`}
        />
      </div>
    </button>
  );
}