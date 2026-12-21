import { Suspense, useEffect, useSyncExternalStore } from 'react';

import SideBar from '~/app/SideBar';
import Loading from '~/components/shared/Loading';

import styles from '../App.module.scss';
import BackendPage from '../pages/BackendPage';
import ConfigPage from '../pages/ConfigPage';
import ConnectionsPage from '../pages/ConnectionsPage';
import LogsPage from '../pages/LogsPage';
import ProxiesPage from '../pages/ProxiesPage';
import QualityPage from '../pages/QualityPage';
import RulesPage from '../pages/RulesPage';
import StyleGuidePage from '../pages/StyleGuidePage';

import APIDiscoveryContainer from './APIDiscoveryContainer';
import { hasQuality } from './bootstrap';

const pages = new Map([
  ['/proxies', <ProxiesPage key="proxies" />],
  ['/rules', <RulesPage key="rules" />],
  ['/connections', <ConnectionsPage key="connections" />],
  ['/logs', <LogsPage key="logs" />],
  ['/configs', <ConfigPage key="configs" />],
]);

if (hasQuality) pages.set('/quality', <QualityPage />);
if (import.meta.env.DEV) pages.set('/style', <StyleGuidePage />);

function subscribeToHashChange(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}

function readHashPath() {
  const raw = window.location.hash.slice(1).split(/[?#]/, 1)[0].replace(/\/+$/, '');
  const path = raw.startsWith('/') ? raw : '/' + raw;
  try {
    return decodeURI(path).toLowerCase();
  } catch {
    // A malformed bookmark still leaves the navigation available.
    return path;
  }
}

function Dashboard({ pathname }: { pathname: string }) {
  return (
    <>
      <APIDiscoveryContainer />
      <SideBar pathname={pathname} />
      {/* Keep navigation available while the selected page waits for its backend. */}
      <div key={pathname} className={styles.content}>
        <Suspense fallback={<Loading />}>{pages.get(pathname)}</Suspense>
      </div>
    </>
  );
}

export function AppRouter() {
  const path = useSyncExternalStore(subscribeToHashChange, readHashPath);
  const redirectToProxies = path === '/' || path === '/home';

  useEffect(() => {
    if (redirectToProxies) window.location.replace('#/proxies');
  }, [redirectToProxies]);

  return (
    <div className={styles.app}>
      <Suspense fallback={<Loading />}>
        {path === '/backend' ? (
          <BackendPage standalone />
        ) : (
          <Dashboard pathname={redirectToProxies ? '/proxies' : path} />
        )}
      </Suspense>
    </div>
  );
}
