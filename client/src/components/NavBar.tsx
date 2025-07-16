import { useState } from "react"
import { Link } from "react-router"

export function NavBar() {
    const [darkMode, setDarkMode] = useState(false)

    const toggleDarkMode = () => {
        setDarkMode((prev) => !prev)
        // Apply dark mode to document if needed
        document.documentElement.classList.toggle("dark")
    }

    return (
        <nav className="bg-magnolia dark:bg-gray-800 shadow-md px-6 py-4 print:hidden">
            <div className="flex justify-between items-center">
                <div>
                    <Link
                        to="/"
                        className="text-medium-slate-blue dark:text-magnolia text-xl font-bold"
                    >
                        RMX
                    </Link>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={toggleDarkMode}
                        className="p-2 rounded-full bg-pale-purple dark:bg-periwinkle hover:bg-periwinkle dark:hover:bg-tropical-indigo transition-colors"
                        aria-label="Toggle dark mode"
                    >
                        {darkMode ? (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                className="h-5 w-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                                />
                            </svg>
                        ) : (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                className="h-5 w-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </nav>
    )
}
