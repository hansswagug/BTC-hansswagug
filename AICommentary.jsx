import { useState } from 'react';
import { getKlines } from '../api/binance';
import { computeIndicators } from '../utils/indicators';
import { callGemini } from '../utils/gemini';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icons';

function fallback(ind, lang) {
  const { lastRSI, lastSMA20, lastSMA50 } = ind;
  if (lang === 'ar') {
    if (lastRSI < 30) return 'السوق في منطقة تشبع بيعي؛ قد يكون هناك احتمال لارتداد صعودي.';
    if (lastRSI > 70) return 'السوق في منطقة تشبع شرائي؛ قد يكون هناك احتمال لتصحيح هبوطي.';
    if (lastSMA20 > lastSMA50) return 'الاتجاه العام صاعد بحسب المتوسطات المتحركة.';
    if (lastSMA20 < lastSMA50) return 'الاتجاه العام هابط بحسب المتوسطات المتحركة.';
    return 'السوق يتحرك بشكل عرضي دون اتجاه واضح.';
  }
  if (lang === 'fr') {
    if (lastRSI < 30) return 'Le marché est en zone de survente ; un rebond haussier est possible.';
    if (lastRSI > 70) return 'Le marché est en zone de surachat ; une correction baissière est possible.';
    if (lastSMA20 > lastSMA50) return 'La tendance générale est haussière selon les moyennes mobiles.';
    if (lastSMA20 < lastSMA50) return 'La tendance générale est baissière selon les moyennes mobiles.';
    return 'Le marché évolue latéralement sans tendance claire.';
  }
  if (lang === 'es') {
    if (lastRSI < 30) return 'El mercado está en zona de sobreventa; es posible un rebote alcista.';
    if (lastRSI > 70) return 'El mercado está en zona de sobrecompra; es posible una corrección bajista.';
    if (lastSMA20 > lastSMA50) return 'La tendencia general es alcista según las medias móviles.';
    if (lastSMA20 < lastSMA50) return 'La tendencia general es bajista según las medias móviles.';
    return 'El mercado se mueve lateralmente sin una tendencia clara.';
  }
  if (lastRSI < 30) return 'Market is in oversold territory; a bullish bounce is possible.';
  if (lastRSI > 70) return 'Market is in overbought territory; a bearish correction is possible.';
  if (lastSMA20 > lastSMA50) return 'Overall trend is bullish according to moving averages.';
  if (lastSMA20 < lastSMA50) return 'Overall trend is bearish according to moving averages.';
  return 'Market is moving sideways without a clear trend.';
}

function buildPrompt(ind, last, symbol, lang) {
  const data = `RSI(14): ${ind.lastRSI?.toFixed(2)}
SMA20: ${ind.lastSMA20?.toFixed(2)}
SMA50: ${ind.lastSMA50?.toFixed(2)}
MACD: ${ind.lastMACD?.MACD?.toFixed(2)}
Signal: ${ind.lastMACD?.signal?.toFixed(2)}
Last price: ${last.close}`;

  if (lang === 'ar') {
    return `أنت محلل سوق عملات رقمية محترف. حلل بيانات ${symbol} التالية واكتب تعليقًا قصيرًا (3-4 جمل) باللغة العربية:
${data}
كن موضوعيًا ولا تعطِ نصائح استثمارية مباشرة.`;
  }
  if (lang === 'fr') {
    return `Tu es un analyste professionnel du marché des cryptomonnaies. Analyse les données suivantes pour ${symbol} et écris un court commentaire (3-4 phrases) en français :
${data}
Sois objectif et ne donne pas de conseils financiers directs.`;
  }
  if (lang === 'es') {
    return `Eres un analista profesional del mercado de criptomonedas. Analiza los siguientes datos de ${symbol} y escribe un breve comentario (3-4 frases) en español:
${data}
Sé objetivo y no des consejos financieros directos.`;
  }
  return `You are a professional crypto market analyst. Analyze the following ${symbol} data and write a short commentary (3-4 sentences) in English:
${data}
Be objective and do not give direct financial advice.`;
}

export default function AICommentary({ interval = '1h', symbol = 'BTCUSDT' }) {
  const { lang, t } = useLanguage();
  const [text, setText] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const candles = await getKlines(interval, 300, symbol);
      const ind = computeIndicators(candles);
      const last = candles[candles.length - 1];

      const prompt = buildPrompt(ind, last, symbol, lang);
      const result = await callGemini(prompt);
      setText(result);
    } catch (e) {
      console.error('AI analysis error:', e);
      setError(e.message);
      // Fallback: عرض تحليل بسيط عند فشل Gemini
      try {
        const candles = await getKlines(interval, 300, symbol);
        const ind = computeIndicators(candles);
        setText(fallback(ind, lang));
      } catch (e2) {
        console.error(e2);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>{t('home.aiCommentary')}</h2>
      <button onClick={analyze} disabled={loading} className="analyze-btn">
        <Icon name="sparkles" size={18} />
        <span>{loading ? t('ai_btn.analyzing') : t('ai_btn.analyze')}</span>
      </button>
      {error && (
        <p className="error" style={{ marginTop: 10 }}>
          {error}
        </p>
      )}
      {text && <p className="commentary">{text}</p>}
    </div>
  );
}