import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
}

const variantClasses = {
  primary: 'text-white font-semibold active:opacity-80',
  secondary: 'bg-gray-800 text-white font-semibold hover:bg-gray-700 active:bg-gray-600',
  ghost: 'text-gray-300 hover:text-white hover:bg-gray-800 active:bg-gray-700',
  danger: 'bg-red-500/20 text-red-400 hover:bg-red-500/30 font-semibold',
};

const sizeClasses = {
  sm: 'py-1.5 px-3 text-sm rounded-lg',
  md: 'py-2.5 px-5 text-sm rounded-xl',
  lg: 'py-3 px-6 text-base rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading,
  fullWidth,
  className = '',
  children,
  disabled,
  style,
  ...props
}) => {
  const isPrimary = variant === 'primary';

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={`
        inline-flex items-center justify-center gap-2 transition-all duration-150
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      style={isPrimary ? { background: 'linear-gradient(135deg, #7C3AED, #EC4899)', ...style } : style}
    >
      {isLoading ? (
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      ) : children}
    </button>
  );
};
