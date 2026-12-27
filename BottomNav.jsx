import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icons';

const NAV_ITEMS = [
  { to: '/', icon: 'home', key: 'nav.home' },
  { to: '/markets', icon: 'chart', key: 'nav.markets' },
  { to: '/calculator', icon: 'calc', key: 'nav.calc' },
  { to: '/ai', icon: 'ai', key: 'nav.ai' },
  { to: '/alerts', icon: 'bell', key: 'nav.alerts' },
];

export default function BottomNav() {
  const { t } = useLanguage();
  const { pathname } = useLocation();

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <div className="bottom-pill">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.to);
          return (
            <NavLink key={item.to} to={item.to} className={`nav-item ${active ? 'active' : ''}`} aria-label={t(item.key)}>
              <Icon name={item.icon} size={22} />
              {active && <span className="nav-dot" />}
            </NavLink>
          );
        })}
      </div>
      <NavLink to="/settings" className={`nav-item nav-settings ${isActive('/settings') ? 'active' : ''}`} aria-label={t('nav.settings')}>
        <Icon name="gear" size={26} />
      </NavLink>
    </nav>
  );
}