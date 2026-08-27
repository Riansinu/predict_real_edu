/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        void: '#05070a',
        panel: '#0b1117',
        line: '#1d2a34',
        cyan: '#65e4ff',
        blue: '#477bff',
        amber: '#ffd166'
      },
      boxShadow: {
        glow: '0 0 35px rgba(101, 228, 255, .18)'
      }
    }
  },
  plugins: []
};
