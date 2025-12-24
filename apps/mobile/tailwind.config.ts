import type { Config } from "tailwindcss";
import { hairlineWidth } from 'nativewind/theme';
// const { hairlineWidth } = require('nativewind/theme');

// module.exports
/** @type {import('tailwindcss').Config} */
const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        professional: {
          main: 'var(--professional-main)',
          sub: 'var(--professional-sub)',

          // Primary Palette
          primary: {
            1: 'var(--professional-primary-1)',
            2: 'var(--professional-primary-2)',
            3: 'var(--professional-primary-3)',
            4: 'var(--professional-primary-4)',
            5: 'var(--professional-primary-5)',
            'alt-1': 'var(--professional-primary-alt-1)',
            'alt-2': 'var(--professional-primary-alt-2)',
            'alt-3': 'var(--professional-primary-alt-3)',
            'alt-4': 'var(--professional-primary-alt-4)',
            'alt-5': 'var(--professional-primary-alt-5)',
          },

          // Semantic Colors
          secondary: 'var(--professional-secondary)',
          'secondary-alt': 'var(--professional-secondary-alt)',
          success: 'var(--professional-success)',
          'success-alt': 'var(--professional-success-alt)',
          info: 'var(--professional-info)',
          'info-alt': 'var(--professional-info-alt)',
          warning: 'var(--professional-warning)',
          'warning-alt': 'var(--professional-warning-alt)',
          danger: 'var(--professional-danger)',
          'danger-alt': 'var(--professional-danger-alt)',

          // Surface & Neutrals
          light: 'var(--professional-light)',
          'light-alt': 'var(--professional-light-alt)',
          dark: 'var(--professional-dark)',
          'dark-alt': 'var(--professional-dark-alt)',
          gray: 'var(--professional-gray)',
          'gray-alt': 'var(--professional-gray-alt)',
          'gray-dark': 'var(--professional-gray-dark)',
          paper: 'var(--professional-paper)',

          // Basic Palette
          blue: 'var(--professional-blue)',
          indigo: 'var(--professional-indigo)',
          purple: 'var(--professional-purple)',
          pink: 'var(--professional-pink)',
          red: 'var(--professional-red)',
          orange: 'var(--professional-orange)',
          yellow: 'var(--professional-yellow)',
          green: 'var(--professional-green)',
          teal: 'var(--professional-teal)',
          cyan: 'var(--professional-cyan)',
          black: 'var(--professional-black)',
          white: 'var(--professional-white)',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;

// const { hairlineWidth } = require('nativewind/theme');
//
// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   darkMode: 'class',
//   content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
//   presets: [require('nativewind/preset')],
//   theme: {
//     extend: {
//       colors: {
//         border: 'hsl(var(--border))',
//         input: 'hsl(var(--input))',
//         ring: 'hsl(var(--ring))',
//         background: 'hsl(var(--background))',
//         foreground: 'hsl(var(--foreground))',
//         primary: {
//           DEFAULT: 'hsl(var(--primary))',
//           foreground: 'hsl(var(--primary-foreground))',
//         },
//         secondary: {
//           DEFAULT: 'hsl(var(--secondary))',
//           foreground: 'hsl(var(--secondary-foreground))',
//         },
//         destructive: {
//           DEFAULT: 'hsl(var(--destructive))',
//           foreground: 'hsl(var(--destructive-foreground))',
//         },
//         muted: {
//           DEFAULT: 'hsl(var(--muted))',
//           foreground: 'hsl(var(--muted-foreground))',
//         },
//         accent: {
//           DEFAULT: 'hsl(var(--accent))',
//           foreground: 'hsl(var(--accent-foreground))',
//         },
//         popover: {
//           DEFAULT: 'hsl(var(--popover))',
//           foreground: 'hsl(var(--popover-foreground))',
//         },
//         card: {
//           DEFAULT: 'hsl(var(--card))',
//           foreground: 'hsl(var(--card-foreground))',
//         },
//       },
//       borderRadius: {
//         lg: 'var(--radius)',
//         md: 'calc(var(--radius) - 2px)',
//         sm: 'calc(var(--radius) - 4px)',
//       },
//       borderWidth: {
//         hairline: hairlineWidth(),
//       },
//       keyframes: {
//         'accordion-down': {
//           from: { height: '0' },
//           to: { height: 'var(--radix-accordion-content-height)' },
//         },
//         'accordion-up': {
//           from: { height: 'var(--radix-accordion-content-height)' },
//           to: { height: '0' },
//         },
//       },
//       animation: {
//         'accordion-down': 'accordion-down 0.2s ease-out',
//         'accordion-up': 'accordion-up 0.2s ease-out',
//       },
//     },
//   },
//   future: {
//     hoverOnlyWhenSupported: true,
//   },
//   plugins: [require('tailwindcss-animate')],
// };
