import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
};

export function Button({ variant = 'primary', children, className = '', ...props }: Props) {
  const variants = {
    primary: 'bg-cyan text-void hover:bg-white shadow-glow',
    secondary: 'border border-cyan/40 text-white hover:border-cyan hover:bg-cyan/10',
    ghost: 'text-white/70 hover:text-white hover:bg-white/5'
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
