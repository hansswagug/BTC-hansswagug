import { useEffect, useState, useRef } from 'react';
import { subscribeAllMiniTickers, getTopCoins, coinIconUrl } from '../api/binance';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icons';

const STORAGE_KEY = 'btc_hansswag_live_coins';
const DEFAULT_COINS = ['BTCUSDT'];

function loadSymbols() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const arr = JSON.parse(saved);
      if (Array.isArray(arr)) return arr;
    }
  } catch {}
  return DEFAULT_COINS;
}

export default function LivePrice() {
  const { t } = useLanguage();
  const [symbols, setSymbols] = useState(loadSymbols);
  const [tickers, setTickers] = useState({}); // map: pair -> data
  const [showPicker, setShowPicker] = useState(false);
  const [allCoins, setAllCoins] = useState([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const tickersRef = useRef({});

  // حفظ التفضيلات
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
  }, [symbols]);

  // WebSocket: تحديث جميع العملات في وقت واحد
  useEffect(() => {
    const unsub = subscribeAllMiniTickers((map) => {
      tickersRef.current = { ...tickersRef.current, ...map };
      // تحديث فقط العملات التي نعرضها (لتحسين الأداء)
      const next = {};
      for (const sym of symbols) {
        if (tickersRef.current[sym]) next[sym] = tickersRef.current[sym];
      }
      setTickers(next);
    });
    return unsub;
  }, [symbols]);

  // Picker
  useEffect(() => {
    if (showPicker) {
      setPickerLoading(true);
      getTopCoins(60)
        .then((d) => { setAllCoins(d); setPickerLoading(false); })
        .catch(() => setPickerLoading(false));
    }
  }, [showPicker]);

  const toggleCoin = (symbol) => {
    if (symbols.includes(symbol)) {
      setSymbols(symbols.filter((s) => s !== symbol));
    } else {
      setSymbols([...symbols, symbol]);
    }
  };

  const removeCoin = (symbol) => {
    setSymbols(symbols.filter((s) => s !== symbol));
  };

  return (
    <div className="card">
      <div className="live-header">
        <h2>{t('home.livePrice')}</h2>
        <button
          className="live-add-btn"
          onClick={() => setShowPicker(true)}
          aria-label={t('home.pickCoin')}
          title={t('home.pickCoin')}
        >
          <Icon name="plus" size={16} />
        </button>
      </div>

      {symbols.length === 0 ? (
        <div className="live-empty">
          <p>{t('home.noLiveCoins')}</p>
          <button className="live-empty-btn" onClick={() => setShowPicker(true)}>
            <Icon name="plus" size={14} />
            {t('home.pickCoin')}
          </button>
        </div>
      ) : (
        <div className="live-list">
          {symbols.map((sym) => (
            <LiveCoinRow
              key={sym}
              symbol={sym}
              ticker={tickers[sym]}
              onRemove={() => removeCoin(sym)}
            />
          ))}
        </div>
      )}

      {showPicker && (
        <div className="live-picker-overlay" onClick={() => setShowPicker(false)}>
          <div className="live-picker" onClick={(e) => e.stopPropagation()}>
            <div className="live-picker-header">
              <span>{t('home.pickCoin')}</span>
              <button onClick={() => setShowPicker(false)} aria-label="Close">×</button>
            </div>
            <div className="live-picker-list">
              {pickerLoading ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  {t('home.loading')}
                </div>
              ) : (
                allCoins.map((c) => {
                  const selected = symbols.includes(c.pair);
                  return (
                    <button
                      key={c.symbol}
                      className={`live-picker-item ${selected ? 'selected' : ''}`}
                      onClick={() => toggleCoin(c.pair)}
                    >
                      <img
                        src={coinIconUrl(c.symbol)}
                        alt={c.symbol}
                        className="live-picker-icon"
                        onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                      />
                      <span className="live-picker-symbol">{c.symbol}</span>
                      <span className="live-picker-price">
                        ${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                      </span>
                      {selected && (
                        <span className="live-picker-check">
                          <Icon name="check" size={16} />
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LiveCoinRow({ symbol, ticker, onRemove }) {
  const base = symbol.replace('USDT', '');
  const [iconError, setIconError] = useState(false);

  const price = ticker?.price;
  const change = ticker?.changePercent;
  const pos = change !== null && change >= 0;

  return (
    <div className="live-coin-row">
      <div className="live-coin-left">
        <div className="coin-icon-wrap" style={{ width: 36, height: 36 }}>
          {!iconError ? (
            <img
              src={coinIconUrl(base)}
              alt={base}
              className="coin-icon"
              onError={() => setIconError(true)}
            />
          ) : (
            <span className="coin-fallback">{base[0]}</span>
          )}
        </div>
        <div className="live-coin-info">
          <div className="live-coin-symbol">{base}/USDT</div>
          {change !== null && change !== undefined && (
            <div className={`live-coin-change ${pos ? 'up' : 'down'}`}>
              {pos ? '+' : ''}{change.toFixed(2)}%
            </div>
          )}
        </div>
      </div>
      <div className="live-coin-right">
        <div className="live-coin-price">
          {price ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}` : '—'}
        </div>
      </div>
      <button className="live-coin-remove" onClick={onRemove} aria-label="Remove">×</button>
    </div>
  );
}