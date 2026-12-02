import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const BaseIcon = ({ children, ...props }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

export const MinimizeIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M5 12h14" />
  </BaseIcon>
);

export const MaximizeIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
  </BaseIcon>
);

export const RestoreIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="4" y="8" width="12" height="12" rx="2" />
    <path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2" />
  </BaseIcon>
);

export const CloseIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </BaseIcon>
);

/** Favorite toggle; pass `fill="currentColor"` for the active state. */
export const StarIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M12 3.5 14.6 8.8l5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z" />
  </BaseIcon>
);

/** Window layout (dock actions menu). */
export const LayoutIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18" />
    <path d="M9 21V9" />
  </BaseIcon>
);

export const CascadeIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="3" y="3" width="12" height="10" rx="1.5" />
    <rect x="9" y="11" width="12" height="10" rx="1.5" />
  </BaseIcon>
);

export const TileIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="3" y="3" width="8" height="8" rx="1.5" />
    <rect x="13" y="3" width="8" height="8" rx="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="1.5" />
    <rect x="13" y="13" width="8" height="8" rx="1.5" />
  </BaseIcon>
);
