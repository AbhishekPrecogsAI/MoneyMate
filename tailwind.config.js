/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx}',
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#6C5CE7',
        success: '#00B894',
        danger: '#FF6B6B',
        warning: '#F0A500',
        muted: '#B2BEC3',
        bg: '#F7F8FA',
        card: '#FFFFFF',
        ink: '#2D3436',
      },
    },
  },
  plugins: [],
};
