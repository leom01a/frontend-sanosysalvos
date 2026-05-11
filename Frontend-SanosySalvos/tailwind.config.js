/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        terracota: {
          50: '#fdf3f1',
          100: '#fbe5e0',
          200: '#f6cfc6',
          300: '#efb0a2',
          400: '#e48570',
          500: '#C8553D',
          600: '#b54430',
          700: '#973827',
          800: '#7d3123',
          900: '#682d22',
        },
        crema: {
          50: '#fdfcf5',
          100: '#F4E8C1',
          200: '#ecd99b',
          300: '#e0c56e',
          400: '#d4ae47',
          500: '#c4982f',
        },
        verde: {
          50: '#f0f5f5',
          100: '#d9eae9',
          200: '#b3d5d4',
          300: '#82b9b7',
          400: '#5C8D89',
          500: '#4a7470',
          600: '#3d5f5c',
          700: '#334e4c',
          800: '#2b4140',
          900: '#263736',
        },
        carbon: '#2C3E50',
      },
      fontFamily: {
        sans: ['Nunito', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
