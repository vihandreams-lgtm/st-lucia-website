/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // St. Lucia Learning Centre Brand Palette (Lively Green, Orange & White)
        brand: {
          green: '#197348',      // Brighter, fresher botanical school green
          darkGreen: '#104F31',  // Deep green for top bar & contrast accents
          mint: '#EBF5EE',       // Soft botanical green tint for alternating sections
          orange: '#EA580C',     // Vibrant St. Lucia orange for buttons & badges
          darkOrange: '#C2410C', // Deeper orange for hover states
          peach: '#FFF2E6',      // Soft warm apricot tint for alternating sections
          gold: '#FBBF24',       // Warm yellow-gold accent
          cream: '#FAF8F5',      // Airy warm-white canvas
          ink: '#142119',        // Deep readable charcoal-green text
          muted: '#4A5D52',      // Soft secondary text

          // Temporary fallback so any remaining admin/legacy utilities stay safe:
          red: '#197348',
          darkRed: '#104F31',
        },
        'primary': '#197348',
        'primary-container': '#EA580C',
        'on-primary': '#FFFFFF',
        'surface': '#FAF8F5',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#F3F8F4',
        'surface-container': '#FFF2E6',
        'on-surface': '#142119',
        'on-surface-variant': '#4A5D52',
        'outline-variant': '#DCE6DF',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      }
    },
  },
  plugins: [],
}