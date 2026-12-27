import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopCoins, subscribeAllMiniTickers } from '../api/binance';
import { CATEGORIES } from '../utils/categories';
import CoinCard from '../components/CoinCard';
import Icon from '../components/Icons';
import { useLanguage } from '../context/LanguageContext';

export default function Markets() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [coins, setCoins] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTopCoins(100)
      .then((d) => { setCoins(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const unsub = subscribeAllMiniTickers((map) => {
      setCoins((prev) =>
        prev.map((c) => {
          const tick = map[c.pair];
          if (!tick) return c;
          return { ...c, price: tick.price, change: tick.changePercent, volume: tick.volume };
        })
      );
    });
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    const cat = CATEGORIES.find((x) => x.id === category);
    const bySymbols = cat?.symbols ? new Set(cat.symbols) : null;

    return coins.filter((c) => {
      if (bySymbols && !bySymbols.has(c.symbol)) return false;
      if (query && !c.symbol.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [coins, query, category]);

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">{t('markets.title')}</h1>
        <p className="page-subtitle">{t('markets.subtitle')}</p>
      </div>

      <div className="search-wrap">
        <span className="search-icon"><Icon name="search" size={18} /></span>
        <input
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('markets.searchPlaceholder')}
        />
      </div>

      <div className="category-tabs">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`category-tab ${category === c.id ? 'active' : ''}`}
            onClick={() => setCategory(c.id)}
          >
            {lang === 'ar' ? c.nameAr : c.nameEn}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">{t('home.loading')}</div>
      ) : filtered.length === 0 ? (
        <div className="placeholder"><p>{t('markets.noResults')}</p></div>
      ) : (
        <div className="coin-grid">
          {filtered.map((c) => (
            <CoinCard key={c.symbol} coin={c} onClick={() => navigate(`/coin/${c.symbol}`)} />
          ))}
        </div>
      )}
    </div>
  );
}