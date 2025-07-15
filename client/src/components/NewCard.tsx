interface NewCardProps {
    onClick: () => void
    text?: string
}

export function NewCard({ onClick, text = "Create New" }: NewCardProps) {
    return (
        <div
            className="
                bg-magnolia dark:bg-gray-800 rounded-lg shadow-lg p-6
                border-2 border-dashed border-tropical-indigo dark:border-periwinkle
                hover:shadow-xl transition-all duration-300
                flex flex-col items-center justify-center
                 cursor-pointer
            "
            onClick={onClick}
        >
            <div className="w-12 rounded-full bg-periwinkle dark:bg-tropical-indigo flex items-center justify-center mb-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                </svg>
            </div>
            <p className="text-medium-slate-blue dark:text-periwinkle font-medium">
                {text}
            </p>
        </div>
    )
}
