import cx from 'clsx';
import { useAtomValue } from 'jotai';
import * as React from 'react';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import {
  Activity,
  Box,
  FileText,
  Globe,
  Link,
  List,
  Settings,
} from '~/components/shared/FeatherIcons';
import { useSlidingIndicator } from '~/hooks/useSlidingIndicator';
import { useVersionNoSuspense } from '~/hooks/useVersion';
import { t } from '~/i18n/en';
import {
  clashAPIConfigAtom,
  clashAPIConfigsAtom,
  selectClashAPIConfig,
  selectedClashAPIConfigIndexAtom,
} from '~/store/app';
import { ClashAPIConfig } from '~/types';

import { hasQuality } from './bootstrap';
import s from './SideBar.module.scss';

const pages = (
  [
    { path: '/proxies', Icon: Globe, label: 'Proxies' },
    { path: '/quality', Icon: Activity, label: 'Quality' },
    { path: '/rules', Icon: List, label: 'Rules' },
    { path: '/connections', Icon: Link, label: 'Conns' },
    { path: '/logs', Icon: FileText, label: 'Logs' },
    { path: '/configs', Icon: Settings, label: 'Config' },
  ] as const
).filter((page) => page.path !== '/quality' || hasQuality);

const SideBarRow = React.memo(function SideBarRow({
  page,
  isActive,
}: {
  page: (typeof pages)[number];
  isActive: boolean;
}) {
  const { path, Icon, label } = page;
  const labelText = t(label);
  return (
    <a
      href={'#' + path}
      className={cx(s.row, isActive && s.rowActive)}
      aria-current={isActive ? 'page' : undefined}
      aria-label={labelText}
    >
      <Icon aria-hidden />
      <span className={s.label}>{labelText}</span>
    </a>
  );
});

export default function SideBar({ pathname }: { pathname: string }) {
  const apiConfig = useAtomValue(clashAPIConfigAtom);
  const apiConfigs = useAtomValue(clashAPIConfigsAtom);
  const selectedClashAPIConfigIndex = useAtomValue(selectedClashAPIConfigIndexAtom);
  const { containerRef, indicatorRef } = useSlidingIndicator('[aria-current="page"]');

  // 不能 suspend：后端连不上时侧边栏是唯一能切到别的后端的地方
  const version = useVersionNoSuspense(apiConfig);
  // fetchVersion 失败时返回空对象而不是抛错，所以拿 version 字段判断连通
  const backendStatus = !version ? 'checking' : version.version ? 'connected' : 'unreachable';
  const onSelectBackend = React.useCallback(
    (config: ClashAPIConfig) => selectClashAPIConfig(config),
    [],
  );
  return (
    <div className={s.root}>
      <div className={s.rows} ref={containerRef}>
        <div className={s.indicator} ref={indicatorRef} aria-hidden="true" />
        {pages.map((page) => (
          <SideBarRow key={page.path} page={page} isActive={pathname === page.path} />
        ))}
      </div>
      <div className={s.footer}>
        <BackendSwitcher
          apiConfigs={apiConfigs}
          selectedIndex={selectedClashAPIConfigIndex}
          status={backendStatus}
          onSelect={onSelectBackend}
        />
        {version?.version ? (
          <span className={s.version} title={version.version}>
            <Box aria-hidden />
            <span className={s.versionText}>{version.version}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
