import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        mtf: {
          primary: '#0F2C59', // Deep navy blue
          secondary: '#E8C872', // Gold accent
          accent: '#FF7B54', // Orange accent
          dark: '#1a1a1a',
          light: '#f4f6f8'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Assuming Inter as a clean, modern default
        serif: ['Merriweather', 'serif']
      }
    },
  },
  plugins: [],
};
export default config;
