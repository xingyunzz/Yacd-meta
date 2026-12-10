import cx from 'clsx';
import type { ComponentProps } from 'react';

import s from './SwitchThemed.module.scss';

type Props = Pick<ComponentProps<'input'>, 'checked' | 'name' | 'disabled' | 'aria-label'> & {
  onChange?: (checked: boolean) => void;
  size?: 'default' | 'mini';
};

export default function SwitchThemed({
  checked = false,
  onChange,
  size = 'default',
  ...props
}: Props) {
  return (
    <span className={cx(s.root, { [s.mini]: size === 'mini' })}>
      <input
        {...props}
        type="checkbox"
        role="switch"
        className={s.input}
        checked={checked}
        onChange={(event) => onChange?.(event.currentTarget.checked)}
      />
      <span aria-hidden="true" className={s.track} />
    </span>
  );
}
