import { Link } from "react-router-dom"

interface CardProps {
    title: string
    img?: string
    desc?: string
    link?: string
    onClick?: () => void
}

export function Card({ title, img, desc, link, onClick }: CardProps) {
    const cardContent = (
        <div
            className={`
                bg-magnolia dark:bg-gray-800 rounded-lg shadow-lg p-6
                border-2 border-periwinkle dark:border-tropical-indigo
                hover:shadow-xl transition-all duration-300
                ${onClick ? "cursor-pointer" : ""}
            `}
            onClick={onClick}
        >
            {img && (
                <div className="mb-4">
                    <img
                        src={img}
                        alt={title}
                        className="w-full h-40 object-cover rounded-md"
                    />
                </div>
            )}
            <h3 className="text-lg font-bold text-medium-slate-blue dark:text-periwinkle mb-2">
                {title}
            </h3>
            {desc && (
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    {desc}
                </p>
            )}
        </div>
    )

    if (link) {
        return (
            <Link to={link} className="block">
                {cardContent}
            </Link>
        )
    }

    return cardContent
}
