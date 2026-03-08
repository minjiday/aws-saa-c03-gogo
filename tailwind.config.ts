import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        sand: "#F5F1E8",
        mist: "#E4EEF2",
        accent: "#0F766E",
        coral: "#D97757",
        warning: "#B45309",
      },
      boxShadow: {
        panel: "0 18px 45px rgba(15, 23, 42, 0.08)",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at top, rgba(15,118,110,0.14), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.98), rgba(245,241,232,0.96))",
      },
    },
  },
  plugins: [],
};

export default config;
