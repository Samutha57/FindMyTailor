/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FAF6E8',
          100: '#FDF5CE',
          200: '#F8DC62',
          300: '#FFA33D',
          400: '#E96A00',
          500: '#766B38',
          600: '#373312',
          700: '#29260D',
          800: '#221F0B',
          900: '#1B1908',
        },
        palette: {
          yellow: '#F8DC62',
          'yellow-soft': '#FDF5CE',
          'yellow-border': '#ECD578',
          orange: '#FFA33D',
          'orange-soft': '#FFF2E0',
          'burnt-orange': '#E96A00',
          olive: '#766B38',
          'deep-olive': '#373312',
          cream: '#FAF6E8',
          border: '#E8DFC0',
        },
      },
    },
  },
  plugins: [],
};
