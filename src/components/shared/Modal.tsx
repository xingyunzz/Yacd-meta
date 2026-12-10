import cx from 'clsx';
import * as React from 'react';
import { createPortal } from 'react-dom';

import s from './Modal.module.scss';

type Props = {
  isOpen: boolean;
  onRequestClose?: () => void;
  onAfterOpen?: () => void;
  className?: string;
  overlayClassName?: string;
  shouldCloseOnOverlayClick?: boolean;
  shouldCloseOnEsc?: boolean;
  title?: string;
  children: React.ReactNode;
};

function Modal({
  isOpen,
  onRequestClose,
  onAfterOpen,
  className,
  overlayClassName,
  shouldCloseOnOverlayClick = true,
  shouldCloseOnEsc = true,
  title = 'Dialog',
  children,
}: Props) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const afterOpen = React.useEffectEvent(() => onAfterOpen?.());

  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    afterOpen();
    return () => dialog.close();
  }, [isOpen]);

  return createPortal(
    <dialog
      ref={dialogRef}
      className={s.dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (shouldCloseOnEsc) onRequestClose?.();
      }}
    >
      {isOpen && (
        <>
          <div
            className={cx(s.overlay, overlayClassName)}
            aria-hidden="true"
            onClick={shouldCloseOnOverlayClick ? onRequestClose : undefined}
          />
          <div className={cx(s.content, className)}>{children}</div>
        </>
      )}
    </dialog>,
    document.body,
  );
}

export default React.memo(Modal);
