export function throttle<T extends any[]>(fn: (...args: T) => unknown, timeout: number) {
  let pending = false;

  return (...args: T) => {
    if (!pending) {
      pending = true;
      fn(...args);
      setTimeout(() => {
        pending = false;
      }, timeout);
    }
  };
}

export function debounce<T extends unknown[]>(fn: (...args: T) => void, timeout: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: T | undefined;

  function flush() {
    if (!pending) return;
    clearTimeout(timer);
    timer = undefined;
    const args = pending;
    pending = undefined;
    fn(...args);
  }

  function schedule(...args: T) {
    clearTimeout(timer);
    pending = args;
    timer = setTimeout(flush, timeout);
  }
  return Object.assign(schedule, { flush });
}

export function trimTrailingSlash(s: string) {
  return s.replace(/\/$/, '');
}

export function pad0(number: number | string, len: number): string {
  let output = String(number);
  while (output.length < len) {
    output = '0' + output;
  }
  return output;
}
