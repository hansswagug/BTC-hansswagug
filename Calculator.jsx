import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { getFiatRates, FIAT_NAMES } from '../utils/fiat';
import Icon from '../components/Icons';

// جلب أسعار العملات الرقمية (USDT)
async function fetchCryptoPrices() {
  const res = await fetch('https://api.binance.com/api/v3/ticker/24hr');
  const data = await res.json();
  const map = {};
  for (const t of data) {
    if (!t.symbol.endsWith('USDT')) continue;
    const base = t.symbol.replace('USDT', '');
    const p = parseFloat(t.lastPrice);
    if (p > 0) map[base] = p;
  }
  return map;
}

// وحدات السرعة → معامل التحويل إلى bit/s
const SPEED_UNITS = [
  { id: 'bps', label: 'bps', factor: 1 },
  { id: 'Kbps', label: 'Kbps', factor: 1e3 },
  { id: 'Mbps', label: 'Mbps', factor: 1e6 },
  { id: 'Gbps', label: 'Gbps', factor: 1e9 },
  { id: 'Tbps', label: 'Tbps', factor: 1e12 },
  { id: 'Bps', label: 'B/s', factor: 8 },
  { id: 'KBps', label: 'KB/s', factor: 8e3 },
  { id: 'MBps', label: 'MB/s', factor: 8e6 },
  { id: 'GBps', label: 'GB/s', factor: 8e9 },
  { id: 'TBps', label: 'TB/s', factor: 8e12 },
];

export default function Calculator() {
  const { t, lang } = useLanguage();
  const [tab, setTab] = useState('currency');

  // ===== Currency =====
  const [cryptoPrices, setCryptoPrices] = useState({});
  const [fiatRates, setFiatRates] = useState({});
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('BTC');
  const [to, setTo] = useState('USD');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([fetchCryptoPrices(), getFiatRates()])
      .then(([crypto, fiat]) => {
        if (!alive) return;
        setCryptoPrices(crypto);
        setFiatRates(fiat);
        setLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e.message);
        setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  // نبني قائمة موحدة: { BTC: { type: 'crypto', usd: 95000 }, USD: { type: 'fiat', usd: 1 }, MAD: { type: 'fiat', usd: 0.099 }, ... }
  const allCurrencies = useMemo(() => {
    const map = {};
    // Crypto: price in USDT ≈ USD
    const topCrypto = ['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'ADA', 'DOGE', 'AVAX', 'DOT', 'LINK', 'MATIC', 'LTC', 'TRX', 'ATOM', 'UNI'];
    for (const sym of topCrypto) {
      if (cryptoPrices[sym]) {
        map[sym] = { type: 'crypto', usd: cryptoPrices[sym] };
      }
    }
    // Fiat: rates[X] = X per 1 USD → usd = 1/rates[X]
    for (const [code, rate] of Object.entries(fiatRates)) {
      if (!rate || rate <= 0) continue;
      map[code] = { type: 'fiat', usd: 1 / rate };
    }
    // USD special (rate = 1)
    map.USD = { type: 'fiat', usd: 1 };
    return map;
  }, [cryptoPrices, fiatRates]);

  const cryptoList = useMemo(
    () => Object.keys(allCurrencies).filter((c) => allCurrencies[c].type === 'crypto').sort(),
    [allCurrencies]
  );
  const fiatList = useMemo(
    () => Object.keys(allCurrencies).filter((c) => allCurrencies[c].type === 'fiat').sort(),
    [allCurrencies]
  );

  const converted = useMemo(() => {
    const a = parseFloat(amount);
    if (!a || !isFinite(a)) return '0';
    const f = allCurrencies[from];
    const tt = allCurrencies[to];
    if (!f || !tt) return '—';
    const result = (a * f.usd) / tt.usd;
    if (result >= 1) return result.toLocaleString('en-US', { maximumFractionDigits: 6 });
    return result.toLocaleString('en-US', { maximumFractionDigits: 10 });
  }, [amount, from, to, allCurrencies]);

  const swap = () => { setFrom(to); setTo(from); };

  // ===== Money calculator =====
  const [money, setMoney] = useState('0');
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [waiting, setWaiting] = useState(false);

  const inputDigit = (d) => {
    if (waiting) { setMoney(d); setWaiting(false); return; }
    setMoney((m) => (m === '0' ? d : m + d));
  };
  const inputDot = () => {
    if (waiting) { setMoney('0.'); setWaiting(false); return; }
    if (!money.includes('.')) setMoney(money + '.');
  };
  const clear = () => { setMoney('0'); setPrev(null); setOp(null); setWaiting(false); };
  const backspace = () => setMoney((m) => (m.length > 1 ? m.slice(0, -1) : '0'));

  const applyOp = (a, b, operator) => {
    switch (operator) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? 0 : a / b;
      default: return b;
    }
  };

  const chooseOp = (operator) => {
    const cur = parseFloat(money);
    if (prev !== null && op && !waiting) {
      const res = applyOp(prev, cur, op);
      setPrev(res);
      setMoney(String(res));
    } else {
      setPrev(cur);
    }
    setOp(operator);
    setWaiting(true);
  };

  const equals = () => {
    const cur = parseFloat(money);
    if (prev !== null && op) {
      const res = applyOp(prev, cur, op);
      setMoney(String(res));
      setPrev(null);
      setOp(null);
      setWaiting(true);
    }
  };

  // ===== Speed calculator =====
  const [speedVal, setSpeedVal] = useState('1');
  const [speedFrom, setSpeedFrom] = useState('Mbps');
  const [speedTo, setSpeedTo] = useState('MBps');

  const speedResult = useMemo(() => {
    const v = parseFloat(speedVal);
    if (!v || !isFinite(v)) return '0';
    const fromU = SPEED_UNITS.find((u) => u.id === speedFrom);
    const toU = SPEED_UNITS.find((u) => u.id === speedTo);
    if (!fromU || !toU) return '—';
    return ((v * fromU.factor) / toU.factor).toLocaleString('en-US', { maximumFractionDigits: 6 });
  }, [speedVal, speedFrom, speedTo]);

  const quickPairs = [
    ['BTC', 'USD'], ['BTC', 'MAD'], ['BTC', 'EUR'],
    ['ETH', 'USD'], ['ETH', 'MAD'], ['USD', 'MAD'],
    ['EUR', 'MAD'], ['DOGE', 'USD'],
  ];

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">{t('calc.title')}</h1>
        <p className="page-subtitle">{t('calc.subtitle')}</p>
      </div>

      <div className="segmented" style={{ marginBottom: 16, width: 'fit-content' }}>
        <button className={tab === 'currency' ? 'active' : ''} onClick={() => setTab('currency')}>
          {t('calc.tabCurrency')}
        </button>
        <button className={tab === 'money' ? 'active' : ''} onClick={() => setTab('money')}>
          {t('calc.tabMoney')}
        </button>
        <button className={tab === 'speed' ? 'active' : ''} onClick={() => setTab('speed')}>
          {t('calc.tabSpeed')}
        </button>
      </div>

      {/* ===== Currency Tab ===== */}
      {tab === 'currency' && (
        <div className="card">
          {loading && <div className="loading">{t('home.loading')}</div>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && (
            <>
              <div className="calc-row">
                <input
                  className="text-input calc-amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1"
                />
                <select className="select-input calc-select" value={from} onChange={(e) => setFrom(e.target.value)}>
                  <optgroup label="Crypto">
                    {cryptoList.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                  <optgroup label="Fiat">
                    {fiatList.map((c) => (
                      <option key={c} value={c}>{c}{FIAT_NAMES[c] ? ` – ${FIAT_NAMES[c]}` : ''}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
                <button onClick={swap} className="icon-btn" title="Swap">
                  <Icon name="refresh" size={18} />
                </button>
              </div>

              <div className="calc-row">
                <div className="calc-result">{converted}</div>
                <select className="select-input calc-select" value={to} onChange={(e) => setTo(e.target.value)}>
                  <optgroup label="Crypto">
                    {cryptoList.map((c) => <option key={c} value={c}>{c}</option>)}
                  </optgroup>
                  <optgroup label="Fiat">
                    {fiatList.map((c) => (
                      <option key={c} value={c}>{c}{FIAT_NAMES[c] ? ` – ${FIAT_NAMES[c]}` : ''}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                {quickPairs.map(([a, b]) => (
                  <button
                    key={`${a}-${b}`}
                    className="quick-pair-btn"
                    onClick={() => { setFrom(a); setTo(b); setAmount('1'); }}
                  >
                    {a} → {b}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ===== Money Tab ===== */}
      {tab === 'money' && (
        <div className="card">
          <div className="money-display">{money}</div>
          <div className="money-grid">
            {['7', '8', '9', '/'].map((k) => (
              <button key={k} className={`money-btn ${k === '/' ? 'op' : ''}`} onClick={() => k === '/' ? chooseOp('/') : inputDigit(k)}>{k}</button>
            ))}
            {['4', '5', '6', '*'].map((k) => (
              <button key={k} className={`money-btn ${k === '*' ? 'op' : ''}`} onClick={() => k === '*' ? chooseOp('*') : inputDigit(k)}>{k}</button>
            ))}
            {['1', '2', '3', '-'].map((k) => (
              <button key={k} className={`money-btn ${k === '-' ? 'op' : ''}`} onClick={() => k === '-' ? chooseOp('-') : inputDigit(k)}>{k}</button>
            ))}
            <button className="money-btn" onClick={inputDot}>.</button>
            <button className="money-btn" onClick={() => inputDigit('0')}>0</button>
            <button className="money-btn eq" onClick={equals}>=</button>
            <button className="money-btn op" onClick={() => chooseOp('+')}>+</button>
            <button className="money-btn clr" onClick={clear}>C</button>
            <button className="money-btn" onClick={backspace}>⌫</button>
          </div>
        </div>
      )}

      {/* ===== Speed Tab ===== */}
      {tab === 'speed' && (
        <div className="card">
          <div className="calc-row">
            <input
              className="text-input calc-amount"
              type="number"
              value={speedVal}
              onChange={(e) => setSpeedVal(e.target.value)}
              placeholder="1"
            />
            <select className="select-input calc-select" value={speedFrom} onChange={(e) => setSpeedFrom(e.target.value)}>
              {SPEED_UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>

          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', margin: '12px 0' }}>=</div>

          <div className="calc-row">
            <div className="calc-result">{speedResult}</div>
            <select className="select-input calc-select" value={speedTo} onChange={(e) => setSpeedTo(e.target.value)}>
              {SPEED_UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>

          <p className="bs-hint" style={{ marginTop: 16 }}>
            {t('calc.speedHint')}
          </p>
        </div>
      )}
    </div>
  );
}