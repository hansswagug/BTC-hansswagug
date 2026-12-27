import Icon from '../components/Icons';
import { useLanguage } from '../context/LanguageContext';

export default function Alerts() {
  const { t } = useLanguage();
  return (
    <div className="placeholder page-enter">
      <div className="placeholder-icon">
        <Icon name="bell" size={44} />
      </div>
      <h2>{t('alerts.title')}</h2>
      <p style={{ marginBottom: 8 }}>{t('alerts.subtitle')}</p>
      <p style={{ marginBottom: 16 }}>{t('alerts.comingSoon')}</p>
      <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{t('alerts.comingSoonDesc')}</p>
    </div>
  );
}