import type { Config } from 'tailwindcss';
import nextjsConfig from '@jindc/tailwind-config/nextjs';

const config: Config = {
  ...nextjsConfig,
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
};

export default config;
