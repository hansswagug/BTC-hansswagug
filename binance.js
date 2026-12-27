const BASE = 'https://api.binance.com';
const WS_BASE = 'wss://stream.binance.com:9443';

// ============ REST APIs ============
export async function getKlines(interval = '1h', limit = 300, symbol = 'BTCUSDT') {
  const url = `${BASE}/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Binance klines error: ${res.status}`);
  const raw = await res.json();
  return raw.map((k) => ({
    time: k[0] / 1000,
    open: parseFloat(k[1]),
    high: parseFloat(k[2]),
    low: parseFloat(k[3]),
    close: parseFloat(k[4]),
    volume: parseFloat(k[5]),
  }));
}

export async function getTicker(symbol = 'BTCUSDT') {
  const res = await fetch(`${BASE}/api/v3/ticker/24hr?symbol=${symbol}`);
  if (!res.ok) throw new Error('Ticker error');
  return res.json();
}

export async function getTopCoins(limit = 60) {
  const res = await fetch(`${BASE}/api/v3/ticker/24hr`);
  if (!res.ok) throw new Error('Top coins error');
  const data = await res.json();
  return data
    .filter((t) => t.symbol.endsWith('USDT') && parseFloat(t.quoteVolume) > 0)
    .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
    .slice(0, limit)
    .map((t) => ({
      symbol: t.symbol.replace('USDT', ''),
      pair: t.symbol,
      price: parseFloat(t.lastPrice),
      change: parseFloat(t.priceChangePercent),
      volume: parseFloat(t.quoteVolume),
    }));
}

export function coinIconUrl(symbol) {
  return `https://assets.coincap.io/assets/icons/${symbol.toLowerCase()}@2x.png`;
}

// ============ WebSocket: تحديث جميع العملات في وقت واحد ============
// القناة !miniTicker@arr ترسل مصفوفة بجميع الرموز المتغيرة كل ثانية
export function subscribeAllMiniTickers(onTickers) {
  let ws;
  let reconnectTimer;

  const connect = () => {
    ws = new WebSocket(`${WS_BASE}/ws/!miniTicker@arr`);

    ws.onmessage = (event) => {
      try {
        const arr = JSON.parse(event.data);
        // arr = [{ s: 'BTCUSDT', c: '95000.00', o: '94000.00', h: ..., l: ..., q: ... }, ...]
        const map = {};
        for (const t of arr) {
          if (!t.s.endsWith('USDT')) continue;
          const base = t.s.replace('USDT', '');
          map[t.s] = {
            pair: t.s,
            symbol: base,
            price: parseFloat(t.c),
            open: parseFloat(t.o),
            high: parseFloat(t.h),
            low: parseFloat(t.l),
            volume: parseFloat(t.q),
            changePercent: t.o ? ((parseFloat(t.c) - parseFloat(t.o)) / parseFloat(t.o)) * 100 : 0,
          };
        }
        onTickers(map);
      } catch (e) {
        console.error('miniTicker parse error:', e);
      }
    };

    ws.onclose = () => {
      reconnectTimer = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  };

  connect();

  return () => {
    clearTimeout(reconnectTimer);
    if (ws) ws.close();
  };
}

// ============ WebSocket: تحديث شمعة واحدة (للمخطط) ============
export function subscribeKline(interval, symbol, onCandle) {
  let ws;
  let reconnectTimer;

  const stream = `${symbol.toLowerCase()}@kline_${interval}`;
  const connect = () => {
    ws = new WebSocket(`${WS_BASE}/ws/${stream}`);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const k = msg.k;
        if (!k) return;
        onCandle({
          time: k.t / 1000,
          open: parseFloat(k.o),
          high: parseFloat(k.h),
          low: parseFloat(k.l),
          close: parseFloat(k.c),
          volume: parseFloat(k.v),
          isFinal: k.x,
        });
      } catch (e) {
        console.error('kline parse error:', e);
      }
    };

    ws.onclose = () => {
      reconnectTimer = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  };

  connect();

  return () => {
    clearTimeout(reconnectTimer);
    if (ws) ws.close();
  };
}

// ============ WebSocket: سعر عملة واحدة (للتفاصيل) ============
export function subscribeTicker(onPrice, symbol = 'BTCUSDT') {
  let ws;
  let reconnectTimer;

  const connect = () => {
    ws = new WebSocket(`${WS_BASE}/ws/${symbol.toLowerCase()}@trade`);

    ws.onmessage = (e) => {
      const t = JSON.parse(e.data);
      onPrice(parseFloat(t.p));
    };

    ws.onclose = () => {
      reconnectTimer = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();
  };

  connect();

  return () => {
    clearTimeout(reconnectTimer);
    if (ws) ws.close();
  };
}