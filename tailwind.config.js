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
          // Forest greens — primary brand (matches teaoftherapy.com)
          forest:  '#2d3d26',   // darkest green (hero/footer)
          dark:    '#3a5c2e',   // primary button green
          // Sage greens — accent
          green:   '#9fbd84',   // sage (mid)
          mid:     '#87aa6a',   // sage-dark
          light:   '#c6d9b5',   // pale sage
          sage:    '#c6d9b5',   // alias
          mist:    '#eef4e8',   // very pale sage bg
          // Warm cream page background
          cream:   '#fff7ed',
          // Coral — kept for backward compat on referral/parents contexts
          orange:  '#3a5c2e',   // remapped → forest green
          peach:   '#f6a87a',   // kept for parents page accent only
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
