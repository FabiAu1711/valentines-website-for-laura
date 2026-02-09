import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'valentine-pink': '#F9D5D3',
        'valentine-red': '#C41E3A',
        'valentine-rose': '#FF007F',
        'valentine-light': '#FFB6C1',
        'valentine-hot': '#FF69B4',
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        handwritten: ['Caveat', 'cursive'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
