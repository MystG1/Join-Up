/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        customGray: "#444040",
        customLightGray: "#666363",
        customBoldWhite: "#EAECEA",
        customGreen: "#5BF161",
        customRadientMiddleColor: "#E6FBE7",
      },
    },
  },
  plugins: [],
};
