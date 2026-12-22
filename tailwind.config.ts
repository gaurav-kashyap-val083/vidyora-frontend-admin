import containerQueries from '@tailwindcss/container-queries';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';

// Design tokens: Vidyora plan chapter 3 (sections 3.3 to 3.9).
// Surface and text colours read CSS variables defined in src/styles/globals.css.
const token = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Plan 3.5: 360 (small phones) joins Tailwind's 640/768/1024/1280/1536.
      screens: { xs: '360px' },
      colors: {
        brand: {
          50: '#F3F1FF',
          100: '#E9E5FF',
          200: '#D5CEFF',
          300: '#B6A6FF',
          400: '#9374FF',
          500: '#7444FD',
          600: '#6522F5',
          700: '#5713E0',
          800: '#4910BC',
          900: '#3D0F99',
          950: '#240568',
        },
        ember: {
          50: '#FFF8EB',
          100: '#FFEBC6',
          200: '#FFD488',
          300: '#FFB94A',
          400: '#FF9F20',
          500: '#F97C07',
          600: '#DD5802',
          700: '#B73B06',
          800: '#942D0C',
          900: '#7A260D',
          950: '#461002',
        },
        ink: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        },
        success: { 50: '#F0FDF4', 100: '#DCFCE7', 500: '#22C55E', 600: '#16A34A', 700: '#15803D' },
        warning: { 50: '#FFFBEB', 100: '#FEF3C7', 500: '#F59E0B', 600: '#D97706', 700: '#B45309' },
        danger: { 50: '#FEF2F2', 100: '#FEE2E2', 500: '#EF4444', 600: '#DC2626', 700: '#B91C1C' },
        info: { 50: '#F0F9FF', 100: '#E0F2FE', 500: '#0EA5E9', 600: '#0284C7', 700: '#0369A1' },

        canvas: token('bg'),
        surface: { DEFAULT: token('surface'), 2: token('surface-2') },
        line: token('border'),
        fg: { DEFAULT: token('text'), muted: token('text-muted') },
        primary: {
          DEFAULT: token('primary'),
          hover: token('primary-hover'),
          soft: token('primary-soft'),
        },
        accent: token('accent'),
        ring: token('ring'),
        overlay: 'rgb(var(--color-overlay) / var(--overlay-alpha))',
        player: token('player'),
      },
      fontFamily: {
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      zIndex: {
        header: '20',
        drawer: '30',
        dropdown: '40',
        player: '45',
        modal: '50',
        toast: '60',
      },
      spacing: {
        topbar: '64px',
        'topbar-mobile': '56px',
        sidebar: '240px',
        'sidebar-collapsed': '72px',
      },
      transitionDuration: { fast: '120ms', base: '200ms', slow: '320ms' },
      transitionTimingFunction: { standard: 'cubic-bezier(.2,.8,.2,1)' },
      borderRadius: {
        md: '6px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(15,23,42,.06)',
        sm: '0 1px 3px rgba(15,23,42,.08), 0 1px 2px rgba(15,23,42,.04)',
        card: '0 4px 12px -2px rgba(15,23,42,.10)',
        pop: '0 10px 24px -6px rgba(15,23,42,.18)',
        modal: '0 24px 48px -12px rgba(15,23,42,.30)',
      },
      maxWidth: {
        content: '1440px',
        form: '640px',
      },
      backgroundImage: {
        // Plan 3.3 — Gradients and overlays
        'gradient-brand': 'linear-gradient(135deg, #6522F5 0%, #4910BC 100%)',
        'gradient-ember': 'linear-gradient(135deg, #FF9F20 0%, #DD5802 100%)',
        // Plan 3.3: scrims keep text legible over thumbnails and the player.
        'thumb-scrim': 'linear-gradient(to top, rgb(0 0 0 / .7), transparent 50%)',
        'player-scrim': 'linear-gradient(to top, rgb(0 0 0 / .6), transparent 35%)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        indeterminate: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(250%)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s linear infinite',
        indeterminate: 'indeterminate 1.4s cubic-bezier(.2,.8,.2,1) infinite',
        'fade-in': 'fade-in 200ms cubic-bezier(.2,.8,.2,1)',
        'slide-up': 'slide-up 320ms cubic-bezier(.2,.8,.2,1)',
        'scale-in': 'scale-in 320ms cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [forms, typography, containerQueries],
};

export default config;
