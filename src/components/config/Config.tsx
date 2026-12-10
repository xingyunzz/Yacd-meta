import Button from '~/components/shared/Button';
import { LogOut, Monitor } from '~/components/shared/FeatherIcons';
import { t } from '~/i18n/en';
import { openAPIConfigModal } from '~/store/modals';

import s from './Config.module.scss';

export default function Config({ baseURL }: { baseURL: string }) {
  return (
    <div className={s.root}>
      <div className={s.card}>
        <div className={s.sectionTitle}>
          <Monitor size={20} />
          {t('dashboard')}
        </div>
        <div className={s.label}>{t('current_backend')}</div>
        <p>{baseURL}</p>
        <Button
          start={<LogOut size={16} />}
          label={t('switch_backend')}
          onClick={openAPIConfigModal}
        />
      </div>
    </div>
  );
}
