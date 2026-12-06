interface StatusBadgeProps {
    isDelivered: boolean
    className?: string
}

export function StatusBadge({ isDelivered, className = "" }: StatusBadgeProps) {
    const colorClass = isDelivered
        ? "bg-[#DFF3E7] text-green-800 ring-[#84D19B]"
        : "bg-[#FDFCD4] text-yellow-800 ring-[#F4F493]"

    return (
        <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${colorClass} ${className}`}>
            {isDelivered ? "Entregue" : "Entrega a Combinar"}
        </span>
    )
}
