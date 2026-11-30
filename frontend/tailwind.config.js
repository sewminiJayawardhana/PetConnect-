/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#36745B',
          hover: '#2B5D49',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#F4A261',
          hover: '#E58E49',
          foreground: '#24352C',
        },
        softgreen: {
          DEFAULT: '#E5EFE7',
          foreground: '#24352C',
        },
        cream: '#FAF7F2',
        ink: '#24352C',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: '#E5EFE7',
          foreground: '#24352C',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#24352C',
        },
        popover: {
          DEFAULT: '#FFFFFF',
          foreground: '#24352C',
        },
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
