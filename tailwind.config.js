module.exports = {
  content: ['./src/app/**/*.{html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'nav-bg': 'rgb(3,21,39)',
      },
      fontFamily: {
        noto: ['"Noto Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/line-clamp')],
  corePlugins: {
    preflight: false,
  },
};
