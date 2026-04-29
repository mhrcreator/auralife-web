import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1rem',
        lg: '2rem',
      },
    },
    extend: {
      colors: {
        'bg-base': '#0D0D0F',
        'bg-panel': '#131316',
        'bg-panel-hover': '#1A1A1F',
        'bg-input': '#0D0D0F',
        'border-panel': '#2A2A30',
        'border-subtle': '#1E1E24',
        'border-accent': '#7C3AED',
        'text-primary': '#F4F4F5',
        'text-secondary': '#A1A1AA',
        'text-dim': '#52525B',
        'text-accent': '#7C3AED',
        'accent-purple': '#7C3AED',
        'accent-cyan': '#06B6D4',
        'accent-amber': '#F59E0B',
        'status-pending': '#EAB308',
        'status-active': '#22C55E',
        'status-completed': '#3B82F6',
        'status-overdue': '#EF4444',
        'priority-low': '#22C55E',
        'priority-medium': '#EAB308',
        'priority-high': '#EF4444',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        body: ['Geist', 'sans-serif'],
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
