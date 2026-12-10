export const DOES_NOT_SUPPORT_FETCH = 0;

type ErrorInfo = { message: string; detail?: string };

export const errors: { default: ErrorInfo; [code: number]: ErrorInfo } = {
  [DOES_NOT_SUPPORT_FETCH]: {
    message: 'Browser not supported!',
    detail: 'This browser does not support "fetch", please choose another one.',
  },
  default: {
    message: 'Something went wrong. Clear the browser cache and cookies, then try again.',
  },
};

export type Err = { code: number };

export function deriveMessageFromError(err: Err) {
  const { code } = err;
  if (typeof code === 'number') {
    return errors[code];
  }
  return errors.default;
}
