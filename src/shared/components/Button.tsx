import type { ButtonHTMLAttributes } from 'react';

const styles = {
  primary: 'bg-blue-600 text-white shadow-xs enabled:hover:bg-blue-700',
  secondary: 'border border-zinc-300 bg-white text-zinc-700 enabled:hover:bg-zinc-100',
  danger: 'border border-red-200 bg-red-50 text-red-700 enabled:hover:bg-red-100',
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles };

export function Button({ variant = 'secondary', className = '', type = 'button', ...props }: Props) {
  return (
    <button type={type} {...props}
      className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition focus-visible:ring-3 focus-visible:ring-blue-600/30 disabled:cursor-default disabled:opacity-50 ${styles[variant]} ${className}`} />
  );
}
