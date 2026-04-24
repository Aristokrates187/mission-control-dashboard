/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FDFCFB',
        ink: '#1A1A1A',
        olive: '#5A5A40',
        'olive-soft': '#8a8a6a',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Libre Baskerville"', 'Georgia', 'serif'],
      },
      borderRadius: {
        organic: '32px',
      },
      boxShadow: {
        soft: '0 10px 40px -20px rgba(26, 26, 26, 0.15)',
        card: '0 20px 60px -30px rgba(26, 26, 26, 0.2)',
      },
    },
  },
  plugins: [],
};
