import { useAtomValue } from 'jotai';

import Config from '~/components/config/Config';
import { clashAPIConfigAtom } from '~/store/app';

export default function ConfigPage() {
  const { baseURL } = useAtomValue(clashAPIConfigAtom);
  return <Config baseURL={baseURL} />;
}
