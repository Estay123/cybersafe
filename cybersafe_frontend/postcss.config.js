export default {
  plugins: {
    '@tailwindcss/postcss': {}, // 正确引入 v4 的新包，替换原先的 'tailwindcss'
    autoprefixer: {},
  },
}