import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Icon from './Icons';
import Logo from './Logo';

export default function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="topbar-logo"><Logo size={34} showText={false} /></div>
        <div className="topbar-text">
          <span className="topbar-title">BTC Hansswag</span>
          <span className="topbar-subtitle">AI Analytics</span>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="icon-btn lang-btn" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>
          <Icon name="globe" size={18} />
          <span>{lang === 'en' ? 'AR' : 'EN'}</span>
        </button>
        <button className="icon-btn" onClick={toggleTheme}>
          <Icon name={theme === 'light' ? 'moon' : 'sun'} size={20} />
        </button>
        {user ? (
          <>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.displayName || user.email}
            </span>
            <button className="icon-btn" onClick={logout} title={t('auth.logout')}>
              <Icon name="logout" size={18} />
            </button>
          </>
        ) : (
          <button className="icon-btn" onClick={() => navigate('/auth')} title={t('auth.login')}>
            <Icon name="user" size={20} />
          </button>
        )}
      </div>
    </header>
  );
}