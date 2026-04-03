/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tot: {
          // Sage greens (from sofa/brand)
          green:   '#9fbd84',   // primary sage
          mid:     '#87aa6a',   // mid sage
          light:   '#c6d9b5',   // pale sage
          sage:    '#c6d9b5',   // alias
          mist:    '#eef4e8',   // very pale sage bg
          // Warm cream page background
          cream:   '#fff7ed',
          // Orange accent (tea mug / brand highlight)
          orange:  '#f28c52',
          peach:   '#f6a87a',
          // Neutrals
          gold:    '#d8b46a',
          pink:    '#e8c7be',
          charcoal:'#3a3a3a',
          warmgray:'#6a655f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
