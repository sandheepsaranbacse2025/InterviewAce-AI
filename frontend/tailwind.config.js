/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0A0C10",
          900: "#0E1117",
          800: "#12151C",
          700: "#1A1E27",
          600: "#242936",
        },
        border: "#232838",
        mint: {
          400: "#4EE1A0",
          500: "#3ED598",
          600: "#2FB57F",
        },
        signal: {
          400: "#8B93FF",
          500: "#6C7CFF",
          600: "#5563E8",
        },
        amber: {
          400: "#F7B84B",
          500: "#F5A623",
        },
        ink: {
          100: "#E7EAF0",
          300: "#B3B9C9",
          500: "#8B93A7",
          700: "#5A6178",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.35)",
        glow: "0 0 0 1px rgba(62,213,152,0.25), 0 0 24px rgba(62,213,152,0.15)",
      },
      backgroundImage: {
        "grid-fade": "radial-gradient(circle at 20% -10%, rgba(108,124,255,0.14), transparent 45%), radial-gradient(circle at 90% 10%, rgba(62,213,152,0.10), transparent 40%)",
      },
      keyframes: {
        pulseSignal: {
          "0%, 100%": { opacity: 1, transform: "scale(1)" },
          "50%": { opacity: 0.5, transform: "scale(1.4)" },
        },
      },
      animation: {
        pulseSignal: "pulseSignal 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
