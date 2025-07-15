import { forwardRef } from "react"

interface TextAreaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string
    error?: string
    fullWidth?: boolean
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ label, error, fullWidth = false, className = "", ...props }, ref) => {
        return (
            <div className={`mb-4 ${fullWidth ? "w-full" : ""}`}>
                {label && (
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    className={`
                        border-2 rounded-md px-4 py-2 w-full text-gray-800 dark:text-gray-200
                        bg-white dark:bg-gray-700
                        border-pale-purple dark:border-gray-600
                        focus:border-medium-slate-blue dark:focus:border-tropical-indigo
                        focus:outline-none
                        ${error ? "border-red-500 dark:border-red-400" : ""}
                        ${className}
                    `}
                    rows={4}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                )}
            </div>
        )
    }
)

TextArea.displayName = "TextArea"
