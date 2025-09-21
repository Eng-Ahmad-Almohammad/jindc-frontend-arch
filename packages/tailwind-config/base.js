/** @type {import('tailwindcss').Config} */
export const baseConfig = {
  content: [
    // This will be overridden by each app
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  plugins: [
    // Add common plugins here
    // require('@tailwindcss/forms'),
    // require('@tailwindcss/typography'),
  ],
};

export default baseConfig;
