/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // 设置 HarmonyOS 为默认字体
        sans: [
          'HarmonyOS',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'sans-serif',
        ],
        // 也可以单独定义 HarmonyOS 字体类
        harmony: ['HarmonyOS', 'sans-serif'],
      },
      colors: {
        'hover-color': 'var(--color-hover)',
      },
    },
  },
  plugins: [],
}
