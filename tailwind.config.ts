import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#040d26",
          900: "#071331",
          800: "#0a1a40",
          700: "#102454",
        },
        brand: {
          blue: "#1e77ff",
          cyan: "#6ed3ff",
          sky: "#8fb6ff",
          soft: "#b7d2ff",
        },
        light: {
          bg: "#e6edf8",
          panel: "#eef3fb",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        display: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
