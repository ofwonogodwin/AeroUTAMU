import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#002B5B',
        secondary: '#0099FF',
        teal: '#007B83',
        background: '#F2F4F7',
        text: '#374151',
        success: '#22C55E',
        warning: '#FACC15',
        danger: '#DC2626',
      },
    },
  },
  plugins: [],
}
export default config