import { useEffect, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import { getKlines, subscribeKline } from '../api/binance';
import {
  computeIndicators,
  generateSignals,
  computeSupportResistance,
} from '../utils/indicators';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icons';

const REFRESH_MS = 60000; // REST refresh احتياطي كل 60 ثانية (WebSocket هو الأساسي)

export default function PriceChart({ interval = '1h', symbol = 'BTCUSDT' }) {
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const tooltipRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef({});
  const loadRef = useRef(null);
  const lastCandleRef = useRef(null);

  const { theme } = useTheme();
  const { t } = useLanguage();

  const [showSMA, setShowSMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [isReloading, setIsReloading] = useState(false);

  // ============ إنشاء المخطط ============
  useEffect(() => {
    if (!containerRef.current) return;

    const css = getComputedStyle(document.documentElement);
    const chartBg = css.getPropertyValue('--chart-bg').trim();
    const chartText = css.getPropertyValue('--chart-text').trim();
    const chartGrid = css.getPropertyValue('--chart-grid').trim();

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 420,
      layout: { background: { color: chartBg }, textColor: chartText },
      grid: {
        vertLines: { color: chartGrid },
        horzLines: { color: chartGrid },
      },
      timeScale: { borderColor: chartGrid, timeVisible: true, secondsVisible: false },
      rightPriceScale: { borderColor: chartGrid },
      crosshair: { mode: 1 },
    });

    chartRef.current = chart;

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.82, bottom: 0 },
    });

    const sma20Series = chart.addLineSeries({
      color: '#F7931A',
      lineWidth: 2,
      title: 'SMA20',
      crosshairMarkerVisible: false,
    });

    const sma50Series = chart.addLineSeries({
      color: '#6366f1',
      lineWidth: 2,
      title: 'SMA50',
      crosshairMarkerVisible: false,
    });

    seriesRef.current = {
      chart,
      candleSeries,
      volumeSeries,
      sma20Series,
      sma50Series,
      priceLines: [],
    };

    chart.subscribeCrosshairMove((param) => {
      const tooltip = tooltipRef.current;
      if (!tooltip) return;
      if (!param.point || !param.time || param.point.x < 0 || param.point.y < 0) {
        tooltip.style.opacity = '0';
        return;
      }
      const data = param.seriesData.get(candleSeries);
      if (!data) {
        tooltip.style.opacity = '0';
        return;
      }
      tooltip.style.opacity = '1';
      tooltip.style.left = `${param.point.x + 14}px`;
      tooltip.style.top = `${param.point.y + 14}px`;
      const date = new Date(param.time * 1000);
      tooltip.innerHTML = `
        <div class="tt-date">${date.toLocaleString()}</div>
        <div class="tt-row"><span>O</span><b>${data.open.toFixed(2)}</b></div>
        <div class="tt-row"><span>H</span><b>${data.high.toFixed(2)}</b></div>
        <div class="tt-row"><span>L</span><b>${data.low.toFixed(2)}</b></div>
        <div class="tt-row"><span>C</span><b>${data.close.toFixed(2)}</b></div>
      `;
    });

    const resize = () => chart.applyOptions({ width: containerRef.current.clientWidth });
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = {};
    };
  }, [theme]);

  // ============ جلب التاريخي (REST) + التحديث الفوري (WebSocket) ============
  useEffect(() => {
    const refs = seriesRef.current;
    if (!refs.candleSeries) return;

    // 1. REST: تحميل البيانات التاريخية
    const loadHistory = async () => {
      try {
        const candles = await getKlines(interval, 300, symbol);
        if (!candles.length) return;

        refs.candleSeries.setData(candles);
        lastCandleRef.current = candles[candles.length - 1];

        const ind = computeIndicators(candles);

        refs.volumeSeries.setData(
          candles.map((c, i) => ({
            time: c.time,
            value: c.volume,
            color: candles[i].close >= candles[i].open
              ? 'rgba(16,185,129,0.5)'
              : 'rgba(239,68,68,0.5)',
          }))
        );

        const sma20Data = candles
          .map((c, i) => ({ time: c.time, value: ind.sma20[i] }))
          .filter((d) => d.value !== null && d.value !== undefined);
        refs.sma20Series.setData(sma20Data);

        const sma50Data = candles
          .map((c, i) => ({ time: c.time, value: ind.sma50[i] }))
          .filter((d) => d.value !== null && d.value !== undefined);
        refs.sma50Series.setData(sma50Data);

        refs.candleSeries.setMarkers(generateSignals(candles, ind));

        refs.priceLines.forEach((pl) => refs.candleSeries.removePriceLine(pl));
        refs.priceLines = [];

        const { support, resistance } = computeSupportResistance(candles);
        if (resistance) {
          refs.priceLines.push(
            refs.candleSeries.createPriceLine({
              price: resistance,
              color: '#ef4444',
              lineWidth: 1,
              lineStyle: 2,
              axisLabelVisible: true,
              title: 'R',
            })
          );
        }
        if (support) {
          refs.priceLines.push(
            refs.candleSeries.createPriceLine({
              price: support,
              color: '#10b981',
              lineWidth: 1,
              lineStyle: 2,
              axisLabelVisible: true,
              title: 'S',
            })
          );
        }

        refs.chart.timeScale().fitContent();
      } catch (e) {
        console.error('Chart history load error:', e);
      }
    };

    loadRef.current = loadHistory;
    loadHistory();

    // 2. WebSocket: تحديث الشمعة الحالية لحظة بلحظة
    const unsubKline = subscribeKline(interval, symbol, (candle) => {
      const refs = seriesRef.current;
      if (!refs.candleSeries) return;

      refs.candleSeries.update({
        time: candle.time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      });

      refs.volumeSeries.update({
        time: candle.time,
        value: candle.volume,
        color: candle.close >= candle.open
          ? 'rgba(16,185,129,0.5)'
          : 'rgba(239,68,68,0.5)',
      });

      lastCandleRef.current = candle;

      // إذا أغلقت الشمعة (isFinal) → نعيد حساب الإشارات
      if (candle.isFinal) {
        // نعيد تحميل التاريخي لإعادة حساب SMA/Markers
        loadHistory();
      }
    });

    // 3. REST احتياطي: إعادة تحميل التاريخي كل 60 ثانية
    const id = setInterval(loadHistory, REFRESH_MS);

    return () => {
      clearInterval(id);
      unsubKline();
      loadRef.current = null;
    };
  }, [interval, symbol]);

  useEffect(() => {
    const refs = seriesRef.current;
    if (refs.sma20Series) refs.sma20Series.applyOptions({ visible: showSMA });
    if (refs.sma50Series) refs.sma50Series.applyOptions({ visible: showSMA });
  }, [showSMA]);

  useEffect(() => {
    const refs = seriesRef.current;
    if (refs.volumeSeries) refs.volumeSeries.applyOptions({ visible: showVolume });
  }, [showVolume]);

  const zoomIn = () => chartRef.current?.timeScale().zoomIn();
  const zoomOut = () => chartRef.current?.timeScale().zoomOut();
  const resetView = () => chartRef.current?.timeScale().fitContent();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      wrapperRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleReload = async () => {
    if (isReloading || !loadRef.current) return;
    setIsReloading(true);
    try {
      await loadRef.current();
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setIsReloading(false), 700);
  };

  return (
    <div className="card">
      <h2>{t('home.chart')} · {symbol.replace('USDT', '')}/USDT ({interval})</h2>
      <div ref={wrapperRef} className="chart-wrap">
        <div ref={containerRef} style={{ width: '100%' }} />
        <div ref={tooltipRef} className="chart-tooltip" />

        <button
          className={`chart-reload-btn ${isReloading ? 'spinning' : ''}`}
          onClick={handleReload}
          aria-label="Reload chart"
          title="Reload"
        >
          <Icon name="refresh" size={18} />
        </button>

        <div className="chart-controls">
          <button onClick={zoomIn} title="Zoom In">+</button>
          <button onClick={zoomOut} title="Zoom Out">−</button>
          <button onClick={resetView} title="Reset">⤢</button>
          <button
            onClick={() => setShowSMA((v) => !v)}
            className={showSMA ? 'active' : ''}
            title="SMA"
          >
            SMA
          </button>
          <button
            onClick={() => setShowVolume((v) => !v)}
            className={showVolume ? 'active' : ''}
            title="Volume"
          >
            VOL
          </button>
          <button onClick={toggleFullscreen} title="Fullscreen">⛶</button>
        </div>
      </div>
    </div>
  );
}