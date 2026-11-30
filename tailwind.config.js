/** @type {import('tailwindcss').Config} */
import { colors } from './src/constants/colors';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: colors.primary,
          hover: colors.primaryHover,
        },
        secondary: {
          DEFAULT: colors.secondary,
          hover: colors.secondaryHover,
        },
        success: colors.success,
        warning: colors.warning,
        danger: colors.danger,
        text: {
          primary: colors.textPrimary,
          secondary: colors.textSecondary,
        },
        background: {
          light: colors.lightBg,
        },
        border: colors.border,
      }
    },
  },
  plugins: [],
};