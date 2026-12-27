import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from '../components/Logo';

const OTP_LENGTH = 6;

function ChartBg() {
  const candles = Array.from({ length: 28 }).map((_, i) => {
    const h = 40 + Math.abs(Math.sin(i * 0.8)) * 180;
    const wickH = h + 40 + Math.abs(Math.cos(i * 1.3)) * 30;
    const x = 40 + i * 42;
    const y = 480 - h;
    const wickTop = y - 20;
    const wickBottom = y + h + 20;
    const up = Math.sin(i) > 0;
    return { x, y, h, wickTop, wickBottom, up };
  });
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="auth-bg-chart-svg">
      <g stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none">
        <line x1="0" y1="150" x2="1200" y2="150" />
        <line x1="0" y1="300" x2="1200" y2="300" />
        <line x1="0" y1="450" x2="1200" y2="450" />
      </g>
      {candles.map((c, i) => (
        <g key={i}>
          <line x1={c.x + 10} y1={c.wickTop} x2={c.x + 10} y2={c.wickBottom}
                stroke={c.up ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.25)'}
                strokeWidth="2" />
          <rect x={c.x} y={c.y} width="20" height={c.h} rx="2"
                fill={c.up ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.2)'} />
        </g>
      ))}
      <polyline
        points="0,440 100,380 200,400 300,300 400,340 500,240 600,270 700,180 800,210 900,140 1000,170 1100,110 1200,130"
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Auth() {
  const { user, signUp, signIn, verifySignup, resendVerification } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // signin | signup | verify | welcome
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [shake, setShake] = useState(false);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    if (mode === 'welcome') {
      const timer = setTimeout(() => navigate('/'), 2200);
      return () => clearTimeout(timer);
    }
  }, [mode, navigate]);

  useEffect(() => {
    if (mode === 'verify' && otp.every((d) => d !== '') && !loading) {
      handleVerify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, mode]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await signUp(email.trim(), password, username.trim());
      setMode('verify');
      setTimeout(() => inputsRef.current[0]?.focus(), 400);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      setMode('welcome');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await verifySignup(email.trim(), otp.join(''));
      setMode('welcome');
    } catch (err) {
      setError(err.message);
      setOtp(Array(OTP_LENGTH).fill(''));
      triggerShake();
      inputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      await resendVerification(email.trim());
      setInfo(t('auth.codeResent'));
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    if (!digit) return;
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const title =
    mode === 'welcome'
      ? 'Welcome'
      : mode === 'verify'
      ? t('auth.enterCode')
      : mode === 'signup'
      ? t('auth.signup')
      : t('auth.login');

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <ChartBg />
        <div className="auth-bg-btc">₿</div>
      </div>

      <div className="auth-stage">
        <h1 className={`auth-signin ${mode === 'welcome' ? 'welcome' : ''}`}>{title}</h1>

        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo-tilt">
              <Logo size={76} showText={false} />
            </div>
            <span className="auth-brand-name">BITCOIN</span>
          </div>

          {/* ===== SIGN IN ===== */}
          {mode === 'signin' && (
            <>
              <p className="auth-subtitle">{t('auth.signinDesc')}</p>
              <form onSubmit={handleSignIn} className="auth-form">
                <div className="auth-field">
                  <label className="auth-label">{t('auth.email')}</label>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label">{t('auth.password')}</label>
                  <input
                    className="auth-input"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="auth-error">{error}</p>}
                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? '...' : t('auth.login')}
                </button>
              </form>
              <p className="auth-switch">
                {t('auth.noAccount')}{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                    setInfo(null);
                  }}
                >
                  {t('auth.signup')}
                </button>
              </p>
            </>
          )}

          {/* ===== SIGN UP ===== */}
          {mode === 'signup' && (
            <>
              <p className="auth-subtitle">{t('auth.signupDesc')}</p>
              <form onSubmit={handleSignUp} className="auth-form">
                <div className="auth-field">
                  <label className="auth-label">{t('auth.username')}</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="satoshi"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label">{t('auth.email')}</label>
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label">{t('auth.password')}</label>
                  <input
                    className="auth-input"
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                {error && <p className="auth-error">{error}</p>}
                <button className="auth-btn" type="submit" disabled={loading}>
                  {loading ? '...' : t('auth.signup')}
                </button>
              </form>
              <p className="auth-switch">
                {t('auth.haveAccount')}{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setInfo(null);
                  }}
                >
                  {t('auth.login')}
                </button>
              </p>
            </>
          )}

          {/* ===== VERIFY OTP ===== */}
          {mode === 'verify' && (
            <>
              <p className="auth-subtitle">
                {t('auth.codeSentTo')} <strong>{email}</strong>
              </p>
              <div className={`otp-boxes ${shake ? 'shake' : ''}`} onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputsRef.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className={`otp-box ${digit ? 'filled' : ''}`}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              {error && <p className="auth-error">{error}</p>}
              {info && <p className="auth-info">{info}</p>}
              {loading && !error && (
                <p style={{ textAlign: 'center', color: '#6b5a2e', fontSize: 13 }}>
                  {t('ai_btn.analyzing')}
                </p>
              )}
              <p className="auth-resend">
                {t('auth.noCode')}{' '}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="auth-link"
                >
                  {resending ? '...' : t('auth.resend')}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}