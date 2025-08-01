/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "mainBackgroundColor": "#0D1117",
        "columnBackgroundColor": "#161C22",
        "lightBackgroundGrey": "#F8F8F9",
        "darkBackgroundGrey": "#666666",
        "backloadBackgroundColor": "#1C5A7C",
        "pendingBackgroundColor": "#106354",
        "completedBackgroundColor": "#54117D",
      }
    },
  },
  plugins: [],
}

