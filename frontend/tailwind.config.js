/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        im: {
          red:    "#dc2626",
          red2:   "#b91c1c",
          gold:   "#f59e0b",
          gold2:  "#d97706",
          light:  "#fef2f2",
          panel:  "#fff7ed",
          border: "#fecaca",
        },
      },
      backgroundImage: {
        "hex-pattern": "url(\"data:image/svg+xml,%3Csvg width='60' height='52' viewBox='0 0 60 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M15 0L30 8.66 30 25.98 15 34.64 0 25.98 0 8.66z' fill='none' stroke='%23fca5a5' stroke-width='0.5' opacity='0.4'/%3E%3Cpath d='M45 0L60 8.66 60 25.98 45 34.64 30 25.98 30 8.66z' fill='none' stroke='%23fca5a5' stroke-width='0.5' opacity='0.4'/%3E%3Cpath d='M30 17.32L45 25.98 45 43.3 30 51.96 15 43.3 15 25.98z' fill='none' stroke='%23fca5a5' stroke-width='0.5' opacity='0.4'/%3E%3C/svg%3E\")",
      },
      fontFamily: {
        hud:      ["'Share Tech Mono'", "'Courier New'", "monospace"],
        orbitron: ["'Orbitron'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
