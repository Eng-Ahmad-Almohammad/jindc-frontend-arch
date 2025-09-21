import { nextjsConfig } from '@jindc/tailwind-config/nextjs';

/** @type {import('tailwindcss').Config} */
export default {
  ...nextjsConfig,
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    // Include shared UI components
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    ...nextjsConfig.theme,
    extend: {
      ...nextjsConfig.theme.extend,
      // Public app specific customizations
      colors: {
        ...nextjsConfig.theme.extend.colors,
        // Add public-specific colors here if needed
      },
    },
  },
};
