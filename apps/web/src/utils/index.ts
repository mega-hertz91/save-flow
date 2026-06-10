export function debounce<Args extends unknown[], T>(
  fn: (...args: Args) => T,
  t: number,
): (...args: Args) => T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let res: T;

  return function (...args: Args): T {
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(function () {
      res = fn(...args);
    }, t);

    return res;
  };
}
