import React from 'react';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none gap-2 cursor-pointer';

  const sizes = {
    sm: 'text-xs px-4 py-2 rounded-[10px]',
    md: 'text-sm px-5 py-2.5 rounded-[12px]',
    lg: 'text-base px-7 py-3.5 rounded-[14px]',
  };

  const variants = {
    // Solid amber — EduMark primary CTA style
    primary:
      'bg-primary-500 hover:bg-primary-400 text-navy-800 shadow-glow-amber border border-primary-400/30',
    // Navy/white outline — EduMark secondary style
    secondary:
      'bg-white/10 hover:bg-white/20 text-white border-2 border-white/30 shadow-sm',
    // Danger stays red
    danger:
      'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/25',
    // Ghost — subtle transparent
    ghost:
      'hover:bg-navy-card/60 text-navy-800 dark:text-white rounded-[12px]',
    // Outline amber
    outline:
      'border-2 border-primary-500 hover:bg-primary-500/15 text-primary-500 dark:text-primary-400',
  };

  return (
    <button
      className={clsx(baseStyles, sizes[size], variants[variant], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        icon && <span className="flex-shrink-0">{icon}</span>
      )}
      {children}
    </button>
  );
};

export default Button;
