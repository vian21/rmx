interface ButtonProps {
    children: React.ReactNode
    onClick?: () => void
    variant?: "primary" | "secondary" | "outline"
    size?: "sm" | "md" | "lg"
    type?: "button" | "submit" | "reset"
    disabled?: boolean
    fullWidth?: boolean
    className?: string
}

export function Button({
    children,
    onClick,
    variant = "primary",
    size = "md",
    type = "button",
    disabled = false,
    fullWidth = false,
    className = "",
}: ButtonProps) {
    const baseStyles =
        "rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"

    const variantStyles = {
        primary:
            "bg-medium-slate-blue hover:bg-tropical-indigo text-white focus:ring-medium-slate-blue",
        secondary:
            "bg-periwinkle hover:bg-tropical-indigo text-medium-slate-blue hover:text-white focus:ring-periwinkle",
        outline:
            "border-2 border-periwinkle text-medium-slate-blue hover:bg-periwinkle/20 focus:ring-periwinkle",
    }

    const sizeStyles = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-5 py-2.5 text-lg",
    }

    const disabledStyles = disabled
        ? "opacity-50 cursor-not-allowed"
        : "cursor-pointer"
    const widthStyles = fullWidth ? "w-full" : ""

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
                ${baseStyles}
                ${variantStyles[variant]}
                ${sizeStyles[size]}
                ${disabledStyles}
                ${widthStyles}
                ${className}
            `}
        >
            {children}
        </button>
    )
}
