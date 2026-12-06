import { ButtonHTMLAttributes } from "react"

type ButtonVariant = "primary" | "secondary" | "success"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: "bg-primary hover:bg-primary-hover text-gray-900",
    secondary: "bg-secondary hover:bg-secondary-hover text-gray-800",
    success: "bg-success hover:bg-success-hover text-white",
}

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
            {...props}
        />
    )
}
