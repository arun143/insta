import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-custom': 'linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)',
        // 'gradient-custom' : 'linear-gradient(141.72deg, #239C57 -1.01%, #019FC8 103.86%)',
        'gradient-bg':'linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)',   //OPACITY BACKGROUND
        "story-gradient":"linear-gradient(180deg, rgba(67, 42, 119, 0) 3.33%, rgba(67, 42, 119, 0.44) 100%)",  //add story shadow 
        'button-gradient' : 'linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)',

      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        opacityGradient: '#6C47B740',

        // borderCustom:"#452B7A",
        borderCustom:'#452B7A',
        gradient: 'linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)',
        icon:"#452B7A",     //icon color
        custom:"#452B7A",  //for text color
        opacity:"#" //opacity
      },
      fontFamily: {
        damion: ['Damion', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        gilroy_md: ['Gilroy-Medium', 'sans-serif'],
        gilroy_regular: ['Gilroy-Regular', 'sans-serif'],
        gilroy_semibold: ['Gilroy-Semibold', 'sans-serif'],
        gilroy_bold:['Gilroy-Bold','sans-serif'],
      }
    },
  },
  plugins: [],
} satisfies Config;