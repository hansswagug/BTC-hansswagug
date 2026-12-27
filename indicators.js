import { RSI, MACD, SMA, EMA, BollingerBands } from 'technicalindicators';

function padStart(arr, length) {
  const pad = new Array(Math.max(0, length - arr.length)).fill(null);
  return [...pad, ...arr];
}

export function computeIndicators(candles) {
  const closes = candles.map((c) => c.close);

  const rsi = padStart(RSI.calculate({ values: closes, period: 14 }), closes.length);
  const sma20 = padStart(SMA.calculate({ values: closes, period: 20 }), closes.length);
  const sma50 = padStart(SMA.calculate({ values: closes, period: 50 }), closes.length);
  const ema12 = padStart(EMA.calculate({ values: closes, period: 12 }), closes.length);
  const ema26 = padStart(EMA.calculate({ values: closes, period: 26 }), closes.length);

  const macd = MACD.calculate({
    values: closes,
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  });

  const bb = BollingerBands.calculate({ values: closes, period: 20, stdDev: 2 });
  const bbPadded = padStart(bb, closes.length);

  return {
    rsi, sma20, sma50, ema12, ema26, macd, bb: bbPadded,
    lastRSI: rsi[rsi.length - 1],
    lastSMA20: sma20[sma20.length - 1],
    lastSMA50: sma50[sma50.length - 1],
    lastEMA12: ema12[ema12.length - 1],
    lastEMA26: ema26[ema26.length - 1],
    lastMACD: macd[macd.length - 1],
    lastBB: bbPadded[bbPadded.length - 1],
  };
}

export function generateSignals(candles, ind) {
  const markers = [];
  const { sma20, sma50 } = ind;

  for (let i = 1; i < candles.length; i++) {
    if (!sma20[i] || !sma50[i] || !sma20[i - 1] || !sma50[i - 1]) continue;

    if (sma20[i - 1] <= sma50[i - 1] && sma20[i] > sma50[i]) {
      markers.push({
        time: candles[i].time,
        position: 'belowBar',
        color: '#10b981',
        shape: 'arrowUp',
        text: 'BUY',
      });
    } else if (sma20[i - 1] >= sma50[i - 1] && sma20[i] < sma50[i]) {
      markers.push({
        time: candles[i].time,
        position: 'aboveBar',
        color: '#ef4444',
        shape: 'arrowDown',
        text: 'SELL',
      });
    }
  }
  return markers;
}

// حساب نسبة الشراء/البيع من عدة مؤشرات
export function computeBuySell(candles) {
  const closes = candles.map((c) => c.close);
  const ind = computeIndicators(candles);
  if (!ind.lastRSI || !ind.lastSMA20 || !ind.lastSMA50) {
    return { buy: 50, sell: 50 };
  }

  let buyScore = 0;
  let sellScore = 0;

  // 1. RSI (وزن 20)
  if (ind.lastRSI < 30) buyScore += 20;
  else if (ind.lastRSI > 70) sellScore += 20;
  else if (ind.lastRSI < 40) buyScore += 12;
  else if (ind.lastRSI > 60) sellScore += 12;

  // 2. MACD histogram (وزن 20)
  const hist = (ind.lastMACD?.MACD ?? 0) - (ind.lastMACD?.signal ?? 0);
  if (hist > 0) buyScore += 20;
  else if (hist < 0) sellScore += 20;

  // 3. SMA20 vs SMA50 (وزن 20)
  if (ind.lastSMA20 > ind.lastSMA50) buyScore += 20;
  else if (ind.lastSMA20 < ind.lastSMA50) sellScore += 20;

  // 4. EMA12 vs EMA26 (وزن 15)
  if (ind.lastEMA12 && ind.lastEMA26) {
    if (ind.lastEMA12 > ind.lastEMA26) buyScore += 15;
    else if (ind.lastEMA12 < ind.lastEMA26) sellScore += 15;
  }

  // 5. السعر مقابل SMA20 (وزن 15)
  const lastPrice = closes[closes.length - 1];
  if (lastPrice > ind.lastSMA20) buyScore += 15;
  else if (lastPrice < ind.lastSMA20) sellScore += 15;

  // 6. الزخم خلال 14 شمعة (وزن 10)
  const past = closes[closes.length - 15];
  if (past) {
    const mom = ((lastPrice - past) / past) * 100;
    if (mom > 1) buyScore += 10;
    else if (mom < -1) sellScore += 10;
  }

  // 7. Bollinger Bands (وزن 10)
  if (ind.lastBB) {
    if (lastPrice <= ind.lastBB.lower) buyScore += 10;
    else if (lastPrice >= ind.lastBB.upper) sellScore += 10;
  }

  const total = buyScore + sellScore;
  if (total === 0) return { buy: 50, sell: 50 };

  const buy = Math.round((buyScore / total) * 100);
  return { buy, sell: 100 - buy };
}

// دعم/مقاومة بسيطة من آخر N شمعة
export function computeSupportResistance(candles, lookback = 50) {
  const recent = candles.slice(-lookback);
  if (recent.length === 0) return { support: null, resistance: null };
  const resistance = Math.max(...recent.map((c) => c.high));
  const support = Math.min(...recent.map((c) => c.low));
  return { support, resistance };
}