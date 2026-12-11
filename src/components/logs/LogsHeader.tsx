import { Pause, Play, Trash2 } from '~/components/shared/FeatherIcons';
import {
  HeaderActions,
  HeaderButton,
  HeaderRowBreak,
  HeaderSearch,
  headerSearchInlineClass,
  headerSelectClass,
  HeaderTitle,
  PageHeader,
} from '~/components/shared/PageHeader';
import Select from '~/components/shared/Select';
import { TextFilter } from '~/components/shared/TextFilter';
import { t } from '~/i18n/en';
import { useSetLogLevel } from '~/modules/config/hooks';
import { LOG_LEVEL_OPTIONS } from '~/modules/logs/utils';
import { logFilterText } from '~/store/logs';
import type { ClashAPIConfig } from '~/types';

import s from './LogsHeader.module.scss';

type Props = {
  apiConfig: ClashAPIConfig;
  logLevel: string;
  isPaused: boolean;
  toggleIsPaused: () => void;
  onClear: () => void;
};

export function LogsHeader({ apiConfig, logLevel, isPaused, toggleIsPaused, onClear }: Props) {
  const { mutate: setLogLevel, isPending } = useSetLogLevel(apiConfig);
  return (
    <PageHeader>
      <HeaderTitle>{t('Logs')}</HeaderTitle>

      {logLevel !== 'uninit' && (
        <Select
          options={LOG_LEVEL_OPTIONS}
          selected={logLevel.toLowerCase()}
          className={`${headerSelectClass} ${s.levelSelect}`}
          aria-label={t('log_level')}
          disabled={isPending}
          onChange={(e) => setLogLevel(e.currentTarget.value)}
        />
      )}

      <HeaderSearch className={`${headerSearchInlineClass} ${s.search}`}>
        <TextFilter textAtom={logFilterText} placeholder={t('search_logs_placeholder')} />
      </HeaderSearch>

      <HeaderActions className={s.actions}>
        <HeaderButton
          variant={isPaused ? 'paused' : 'ghost'}
          icon={isPaused ? <Play size={14} /> : <Pause size={14} />}
          label={isPaused ? t('Resume Refresh') : t('Pause Refresh')}
          onClick={toggleIsPaused}
        />
        <HeaderButton
          variant="danger"
          icon={<Trash2 size={14} />}
          label={t('Clear')}
          onClick={onClear}
        />
      </HeaderActions>

      {/* 窄屏下强制换行，让级别筛选和搜索独占第二行 */}
      <HeaderRowBreak className={s.rowBreak} />
    </PageHeader>
  );
}
