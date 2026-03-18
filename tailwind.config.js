/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Cores escuras com melhor contraste
        dark: {
          bg: '#0f0f0f',
          card: '#1a1a1a',
          'card-light': '#2a2a2a',
          text: '#ffffff',
          'text-muted': '#b0b0b0',
          border: '#333333',
          hover: '#252525',
        },
        light: {
          bg: '#f5f7fa',
          card: '#ffffff',
          text: '#0f172a',
          'text-muted': '#475569',
          border: '#e2e8f0',
          hover: '#f8fafc',
        },
      },
      boxShadow: {
        soft: '0 2px 4px rgba(0,0,0,0.05)',
        medium: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
        hard: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
      },
    },
  },
  /*   // Configuração do DaisyUI
  plugins: [require('daisyui')],
  // Temas do DaisyUI (opcional - personalize conforme necessidade)
  daisyui: {
    themes: [
      {
        light: {
          ...require('daisyui/src/theming/themes')['light'],
          primary: '#2563eb',
          'primary-content': '#ffffff',
          secondary: '#4f46e5',
          'secondary-content': '#ffffff',
          accent: '#0ea5e9',
          'accent-content': '#ffffff',
          neutral: '#2a2a2a',
          'neutral-content': '#ffffff',
          'base-100': '#ffffff',
          'base-200': '#f5f7fa',
          'base-300': '#e2e8f0',
          'base-content': '#0f172a',
        },
      },
      {
        dark: {
          ...require('daisyui/src/theming/themes')['dark'],
          primary: '#3b82f6',
          'primary-content': '#ffffff',
          secondary: '#6366f1',
          'secondary-content': '#ffffff',
          accent: '#38bdf8',
          'accent-content': '#ffffff',
          neutral: '#2a2a2a',
          'neutral-content': '#ffffff',
          'base-100': '#1a1a1a',
          'base-200': '#0f0f0f',
          'base-300': '#2a2a2a',
          'base-content': '#ffffff',
        },
      },
    ],
    darkTheme: 'dark',
    base: true,
    styled: true,
    utils: true,
    prefix: '',
    logs: false,
    themeRoot: ':root',
  },
 */
};
