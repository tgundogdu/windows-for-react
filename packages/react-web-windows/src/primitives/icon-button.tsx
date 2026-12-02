import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../utils/cx';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'default' | 'danger';
};

export const IconButton = ({ tone = 'default', className, type = 'button', ...props }: IconButtonProps) => (
  <button type={type} data-tone={tone} className={cx('rww-control', className)} {...props} />
);
