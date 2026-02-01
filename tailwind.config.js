/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#E50914', // Netflix Red-ish / Vibrant Red
                    hover: '#b20710',
                    light: '#ff333e'
                },
                background: {
                    DEFAULT: '#141414',
                    paper: '#1f1f1f',
                    dark: '#0f0f0f'
                },
                text: {
                    primary: '#ffffff',
                    secondary: '#b3b3b3',
                    muted: '#666666'
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
