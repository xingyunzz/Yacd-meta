import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useMemo, useState } from 'react';

import { useVersionNoSuspense } from '~/hooks/useVersion';
import { currentTabTitleAtom } from '~/store/title';
import type { TabTitleConfig } from '~/store/types';
import type { ClashAPIConfig } from '~/types';

import { formatTabTitle } from './utils';

/** useTabTitle keeps document.title in sync with the tab title settings. */
export function useTabTitle(apiConfig: ClashAPIConfig, config: TabTitleConfig) {
  // 挂载前 initialState 已按 ?title= 设好 document.title（没给就是 index.html 里的 yacd）
  const [appTitle] = useState(() => document.title);
  const setCurrentTitle = useSetAtom(currentTabTitleAtom);

  const version = useVersionNoSuspense(apiConfig);

  const backend = useMemo(() => {
    try {
      return new URL(apiConfig.baseURL).host;
    } catch {
      return apiConfig.baseURL;
    }
  }, [apiConfig.baseURL]);

  const title = formatTabTitle(config, { backend, version: version?.version, appTitle });

  useEffect(() => {
    document.title = title;
    setCurrentTitle(title);
  }, [title, setCurrentTitle]);
}

/** The tab title currently shown, for previews. */
export function useCurrentTabTitle() {
  return useAtomValue(currentTabTitleAtom);
}
