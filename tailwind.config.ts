import { color } from "framer-motion";
import type { Config } from "tailwindcss";

export default {
  darkMode: "class",

  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      colors: {
        bgPrimary: "var(--bg-primary)",
        bgSecondary: "var(--bg-secondary)",
        textPrimary: "var(--text-primary)",
        textSecondary: "var(--text-secondary)",
        borderColor: "var(--border-color)",
        imageColor: "var(--image-color)",
        modalColor: "var(--modal-color)",
      },

      backgroundImage: {
        "gradient-custom":
          "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",

        "gradient-bg":
          "linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",

        "story-gradient":
          "linear-gradient(180deg, rgba(67, 42, 119, 0) 3.33%, rgba(67, 42, 119, 0.44) 100%)",

        "button-gradient":
          "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
      },
    },
  },

  plugins: [],
} satisfies Config;