/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        navy: '#0F172A',
        primary: '#4F46E5',
        primaryHover: '#4338CA',
        secondary: '#3B82F6',
        success: '#10B981',
        successBg: '#ECFDF5',
        warning: '#F59E0B',
        danger: '#EF4444',
        dangerBg: '#FEF2F2',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cardGlow: '0 12px 32px -8px rgba(79, 70, 229, 0.30)',
        glass: '0 20px 45px -15px rgba(15, 23, 42, 0.14)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(24px, -18px, 0) scale(1.06)' },
        },
      },
      animation: {
        floatSlow: 'floatSlow 20s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
