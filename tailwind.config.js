/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        // Noms distincts des utilitaires fontWeight natifs de Tailwind
        // (font-semibold/font-bold changent le poids, pas le fichier de
        // police — RN a besoin du bon fichier chargé, pas juste d'un
        // fontWeight numérique sur une police custom).
        sans: ["Karla_400Regular"],
        "sans-medium": ["Karla_500Medium"],
        "sans-semibold": ["Karla_600SemiBold"],
        "sans-bold": ["Karla_700Bold"],
        serif: ["Fraunces_600SemiBold"],
        display: ["Fraunces_700Bold"],
        "display-italic": ["Fraunces_500Medium_Italic"],
      },
      colors: {
        cream: {
          50: "#FEFDFB",
          100: "#FBF7EF",
          200: "#F3EBDA",
          900: "#1C1B16",
          950: "#131210",
        },
        sage: {
          50: "#F4F7F3",
          100: "#E7EEE4",
          200: "#CFDDC9",
          300: "#AFC6A6",
          400: "#89AB7D",
          500: "#6B9260",
          600: "#557A4A",
          700: "#44613B",
          800: "#384E31",
          900: "#2E3F29",
        },
        coral: {
          50: "#FDF3F0",
          100: "#FBE3DC",
          200: "#F7C7B8",
          300: "#F2A48D",
          400: "#EC8267",
          500: "#E76F51",
          600: "#D45535",
          700: "#B1432A",
          800: "#8F3624",
          900: "#762F21",
        },
      },
    },
  },
  plugins: [],
};
