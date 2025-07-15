/** @type {import('tailwindcss').Config} */
export default {
    content: ["./src/**/*.{js,jsx,ts,tsx}", "./src/**/*.html"],
    theme: {
        extend: {
            colors: {
                "pale-purple": "hsla(269, 49%, 90%, 1)", // --pale-purple
                magnolia: "hsla(263, 100%, 97%, 1)", // --magnolia
                periwinkle: "hsla(252, 100%, 88%, 1)", // --periwinkle
                "tropical-indigo": "hsla(250, 89%, 78%, 1)", // --tropical-indigo
                "medium-slate-blue": "hsla(241, 96%, 72%, 1)", // --medium-slate-blue
            },
        },
    },
    plugins: [],
}
