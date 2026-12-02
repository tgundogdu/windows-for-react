/** Minimal class name joiner; keeps the library free of clsx/tailwind-merge. */
export const cx = (...classNames: Array<string | false | null | undefined>): string =>
  classNames.filter(Boolean).join(' ');
