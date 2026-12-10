import { useTranslation } from 'react-i18next';

import Button from '~/components/shared/Button';
import { LogOut, Monitor } from '~/components/shared/FeatherIcons';
import Select from '~/components/shared/Select';
import { LANGUAGE_OPTIONS } from '~/modules/config/utils';
import { updateAppConfig } from '~/store/app';
import { openAPIConfigModal } from '~/store/modals';
import type { TabTitleConfig } from '~/store/types';

import s from './Config.module.scss';
import { FontSettings } from './FontSettings';
import { TabTitleSettings } from './TabTitleSettings';

export default function Config({
  baseURL,
  tabTitle,
}: {
  baseURL: string;
  tabTitle: TabTitleConfig;
}) {
  const { t, i18n } = useTranslation();

  return (
    <div className={s.root}>
      <div className={s.card}>
        <div className={s.sectionTitle}>
          <Monitor size={20} />
          {t('dashboard')}
        </div>
        <div className={s.section}>
          <div>
            <div className={s.label}>
              <label htmlFor="dashboard-language">{t('lang')}</label>
            </div>
            <Select
              id="dashboard-language"
              options={LANGUAGE_OPTIONS}
              selected={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
            />
          </div>
          <FontSettings />
          <div>
            <div className={s.label}>{t('current_backend')}</div>
            <p>{baseURL}</p>
            <Button
              start={<LogOut size={16} />}
              label={t('switch_backend')}
              onClick={openAPIConfigModal}
            />
          </div>
          <div className={s.fullRow}>
            <TabTitleSettings
              config={tabTitle}
              onChange={(next) => updateAppConfig('tabTitle', next)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
