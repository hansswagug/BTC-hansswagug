import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const DEFAULTS = {
  defaultInterval: '1h',
  candleCount: '300',
  refreshInterval: '30',
  aiProvider: 'gemini',
  aiApiKey: '',
  alertsEnabled: true,
  soundEnabled: true,
};

function getSetting(key) {
  const v = localStorage.getItem(`btc_hansswag_${key}`);
  if (v !== null) return v;
  return DEFAULTS[key];
}

function setSetting(key, val) {
  localStorage.setItem(`btc_hansswag_${key}`, String(val));
}

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();

  const [defaultInterval, setDefaultIntervalState] = useState(() => getSetting('defaultInterval'));
  const [candleCount, setCandleCountState] = useState(() => getSetting('candleCount'));
  const [refreshInterval, setRefreshIntervalState] = useState(() => getSetting('refreshInterval'));
  const [aiProvider, setAiProviderState] = useState(() => getSetting('aiProvider'));
  const [aiApiKey, setAiApiKeyState] = useState(() => getSetting('aiApiKey'));
  const [alertsEnabled, setAlertsEnabledState] = useState(() => getSetting('alertsEnabled') === 'true');
  const [soundEnabled, setSoundEnabledState] = useState(() => getSetting('soundEnabled') === 'true');

  const update = (key, setState) => (val) => { setState(val); setSetting(key, val); };

  const onDefaultInterval = update('defaultInterval', setDefaultIntervalState);
  const onCandleCount = update('candleCount', setCandleCountState);
  const onRefreshInterval = update('refreshInterval', setRefreshIntervalState);
  const onAiProvider = update('aiProvider', setAiProviderState);
  const onAiApiKey = update('aiApiKey', setAiApiKeyState);
  const onAlertsEnabled = update('alertsEnabled', setAlertsEnabledState);
  const onSoundEnabled = update('soundEnabled', setSoundEnabledState);

  const resetAll = () => {
    if (!window.confirm(t('settings.about.confirm'))) return;
    const keysToRemove = [
      'btc_hansswag_theme', 'btc_hansswag_lang',
      'btc_hansswag_defaultInterval', 'btc_hansswag_candleCount',
      'btc_hansswag_refreshInterval', 'btc_hansswag_aiProvider',
      'btc_hansswag_aiApiKey', 'btc_hansswag_alertsEnabled',
      'btc_hansswag_soundEnabled', 'btc_hansswag_live_coins',
    ];
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">{t('settings.title')}</h1>
        <p className="page-subtitle">{t('settings.subtitle')}</p>
      </div>

      {/* Language */}
      <div className="card settings-section">
        <h2>{t('settings.language.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.language.title')}</span>
            <span className="setting-label-desc">{t('settings.language.desc')}</span>
          </div>
          <div className="segmented">
            <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>English</button>
            <button className={lang === 'ar' ? 'active' : ''} onClick={() => setLang('ar')}>العربية</button>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card settings-section">
        <h2>{t('settings.appearance.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.appearance.themeTitle')}</span>
            <span className="setting-label-desc">{t('settings.appearance.themeDesc')}</span>
          </div>
          <div className="segmented">
            <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>
              {t('settings.appearance.light')}
            </button>
            <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>
              {t('settings.appearance.dark')}
            </button>
          </div>
        </div>
      </div>

      {/* Market */}
      <div className="card settings-section">
        <h2>{t('settings.market.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.market.defaultInterval')}</span>
            <span className="setting-label-desc">{t('settings.market.defaultIntervalDesc')}</span>
          </div>
          <select className="select-input" value={defaultInterval} onChange={(e) => onDefaultInterval(e.target.value)}>
            <option value="15m">15m</option>
            <option value="1h">1h</option>
            <option value="4h">4h</option>
            <option value="1d">1d</option>
          </select>
        </div>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.market.candleCount')}</span>
            <span className="setting-label-desc">{t('settings.market.candleCountDesc')}</span>
          </div>
          <select className="select-input" value={candleCount} onChange={(e) => onCandleCount(e.target.value)}>
            <option value="100">100</option>
            <option value="300">300</option>
            <option value="500">500</option>
          </select>
        </div>
      </div>

      {/* Data */}
      <div className="card settings-section">
        <h2>{t('settings.data.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.data.refreshInterval')}</span>
            <span className="setting-label-desc">{t('settings.data.refreshIntervalDesc')}</span>
          </div>
          <select className="select-input" value={refreshInterval} onChange={(e) => onRefreshInterval(e.target.value)}>
            <option value="5">5s</option>
            <option value="30">30s</option>
            <option value="60">1m</option>
          </select>
        </div>
      </div>

      {/* AI */}
      <div className="card settings-section">
        <h2>{t('settings.ai.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.ai.provider')}</span>
            <span className="setting-label-desc">{t('settings.ai.providerDesc')}</span>
          </div>
          <select className="select-input" value={aiProvider} onChange={(e) => onAiProvider(e.target.value)}>
            <option value="gemini">Gemini</option>
            <option value="groq">Groq</option>
          </select>
        </div>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.ai.apiKey')}</span>
            <span className="setting-label-desc">{t('settings.ai.apiKeyDesc')}</span>
          </div>
          <input
            type="password"
            className="text-input"
            value={aiApiKey}
            onChange={(e) => onAiApiKey(e.target.value)}
            placeholder={t('settings.ai.placeholder')}
          />
        </div>
      </div>

      {/* Notifications */}
      <div className="card settings-section">
        <h2>{t('settings.notifications.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.notifications.alertsTitle')}</span>
            <span className="setting-label-desc">{t('settings.notifications.alertsDesc')}</span>
          </div>
          <button className={`switch ${alertsEnabled ? 'on' : ''}`} onClick={() => onAlertsEnabled(!alertsEnabled)} aria-pressed={alertsEnabled} />
        </div>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.notifications.soundTitle')}</span>
            <span className="setting-label-desc">{t('settings.notifications.soundDesc')}</span>
          </div>
          <button className={`switch ${soundEnabled ? 'on' : ''}`} onClick={() => onSoundEnabled(!soundEnabled)} aria-pressed={soundEnabled} />
        </div>
      </div>

      {/* About */}
      <div className="card settings-section">
        <h2>{t('settings.about.section')}</h2>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.about.version')}</span>
            <span className="setting-label-desc">BTC Hansswag v0.3.0</span>
          </div>
        </div>
        <div className="setting-row">
          <div className="setting-label">
            <span className="setting-label-title">{t('settings.about.reset')}</span>
            <span className="setting-label-desc">{t('settings.about.resetDesc')}</span>
          </div>
          <button
            onClick={resetAll}
            style={{
              padding: '8px 16px', borderRadius: 10,
              background: 'var(--red-soft)', color: 'var(--red)',
              border: '1px solid var(--red)', fontWeight: 700,
              fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {t('settings.about.resetBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}