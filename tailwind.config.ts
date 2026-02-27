import type { Config } from "tailwindcss";

export default {
  content: [
    "./app.vue",
    "./components/**/*.{vue,js,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#F5F7FB",
        sea: "#0EA5E9",
        stone: "#1F2937"
      },
      fontFamily: {
        sans: ["Sora", "ui-sans-serif", "system-ui"]
      }
    }
  },
  plugins: []
} satisfies Config;
