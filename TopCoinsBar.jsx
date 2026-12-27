import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopCoins, coinIconUrl } from '../api/binance';

export default function TopCoinsBar() {
  const [coins, setCoins] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getTopCoins(20).then(setCoins).catch(console.error);
    const id = setInterval(() => {
      getTopCoins(20).then(setCoins).catch(console.error);
    }, 30000);
    return () => clearInterval(id);
  }, []);

  if (coins.length === 0) return <div className="top-coins-bar" />;

  const doubled = [...coins, ...coins]; // للتمرير اللانهائي

  return (
    <div className="top-coins-bar">
      <div className="top-coins-track">
        {doubled.map((c, i) => {
          const pos = c.change >= 0;
          return (
            <button
              key={`${c.symbol}-${i}`}
              className="top-coin"
              onClick={() => navigate(`/coin/${c.symbol}`)}
              type="button"
            >
              <img
                src={coinIconUrl(c.symbol)}
                alt={c.symbol}
                className="top-coin-icon"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <span className="top-coin-symbol">{c.symbol}</span>
              <span className="top-coin-price">
                ${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
              </span>
              <span className={`top-coin-change ${pos ? 'up' : 'down'}`}>
                {pos ? '+' : ''}{c.change.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}