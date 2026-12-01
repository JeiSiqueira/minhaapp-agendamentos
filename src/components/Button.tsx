import React from 'react';

// Mesma paleta das telas de acesso (rosa, minimalista)

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

const variantClasses = {
  primary: 'bg-pink-600 text-white hover:bg-pink-700',
  secondary: 'border border-pink-200 bg-white text-pink-700 hover:bg-pink-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
};

const Button: React.FC<ButtonProps> = ({
  children,
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  className = '',
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium tracking-wide transition
      disabled:cursor-not-allowed disabled:opacity-60
      ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    {...rest}
  >
    {children}
  </button>
);

export default Button;
