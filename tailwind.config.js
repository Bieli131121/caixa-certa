/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B2A28",
        inksoft: "#5B6B66",
        paper: "#F3F1E8",
        paperdark: "#E7E2D2",
        line: "#D9D3C0",
        receita: "#2F6F4E",
        receitasoft: "#E4EEE6",
        despesa: "#B0452C",
        despesasoft: "#F3E5DF",
        gold: "#C99A3E",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
