'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
}

export function Button({ variant = 'primary', children, className, ...props }: ButtonProps) {
  const variantClasses = {
    primary: 'bg-[#7C3AED] hover:bg-[#9D6FEE] text-white',
    secondary: 'bg-[#1A1A1F] hover:bg-[#2A2A30] text-[#F4F4F5] border border-[#2A2A30]',
    danger: 'bg-[#EF4444] hover:bg-[#F87171] text-white',
  };

  return (
    <button
      className={`px-3 py-2 rounded text-xs font-mono uppercase tracking-wider transition-all ${variantClasses[variant]} ${className || ''}`}
      {...props}
    >
      {children}
    </button>
  );
}
