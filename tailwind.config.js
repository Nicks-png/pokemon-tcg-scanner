/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        void: '#07070F',
        surface: '#0F0F1A',
        card: '#16162A',
        border: '#1E1E35',
        lumen: '#6B44CC',
        glow: '#C4A8FF',
        gold: '#FFD700',
        rare: '#4A90D9',
        uncommon: '#5FAD56',
        common: '#8A8A9A',
      },
      fontFamily: {
        sans: ['Inter', 'System'],
        mono: ['Courier Prime', 'Courier', 'monospace'],
      },
    },
  },
  plugins: [],
};
