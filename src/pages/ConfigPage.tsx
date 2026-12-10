import { useAtomValue } from 'jotai';

import Config from '~/components/config/Config';
import { clashAPIConfigAtom, tabTitleAtom } from '~/store/app';

export default function ConfigPage() {
  const { baseURL } = useAtomValue(clashAPIConfigAtom);
  const tabTitle = useAtomValue(tabTitleAtom);
  return <Config baseURL={baseURL} tabTitle={tabTitle} />;
}
