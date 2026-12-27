import Icon from '../components/Icons';
import { useLanguage } from '../context/LanguageContext';

export default function AIPage() {
  const { t } = useLanguage();
  return (
    <div className="placeholder page-enter">
      <div className="placeholder-icon">
        <Icon name="ai" size={44} />
      </div>
      <h2>{t('ai.title')}</h2>
      <p style={{ marginBottom: 8 }}>{t('ai.subtitle')}</p>
      <p style={{ marginBottom: 16 }}>{t('ai.comingSoon')}</p>
      <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{t('ai.comingSoonDesc')}</p>
    </div>
  );
}