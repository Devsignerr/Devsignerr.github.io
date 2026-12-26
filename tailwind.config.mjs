/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        canvas: '#121212',
        panel: '#1e1e1e',
        fg: '#e6e6e6',
        muted: '#a3a3a3',
        line: '#333333',
        ember: '#f0a35e',
        crimson: '#f0523f',
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
