import { useState, useEffect, useRef } from "react"

interface RequirementOption {
    id: string
    displayId: string
    title: string
}

interface SearchableDropdownProps {
    label: string
    projectId: string
    value: string
    onChange: (opts: { name: string; id: string }) => void
    placeholder?: string
    required?: boolean
    name?: string
}

export function SearchableDropdown({
    label,
    projectId,
    value,
    onChange,
    placeholder = "Search requirements...",
    required = false,
    name,
}: SearchableDropdownProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState(value)
    const [options, setOptions] = useState<RequirementOption[]>([])
    const [loading, setLoading] = useState(false)
    const [selectedOption, setSelectedOption] =
        useState<RequirementOption | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    // Search for requirements when searchTerm changes
    useEffect(() => {
        if (searchTerm === "Project") {
            return
        }

        if (!searchTerm || searchTerm.length < 2) {
            setOptions([])
            return
        }

        const searchTimeout = setTimeout(() => {
            const searchRequirements = async () => {
                setLoading(true)
                try {
                    const response = await fetch(
                        `${process.env.PUBLIC_API}/projects/${projectId}/search/requirements?q=${searchTerm}`
                    )

                    if (!response.ok) {
                        throw new Error("Failed to search requirements")
                    }

                    const data = await response.json()
                    setOptions(
                        data.map((req: any) => ({
                            id: req.id,
                            displayId: req.displayId,
                            title: req.title,
                        }))
                    )
                } catch (err) {
                    console.error("Error searching requirements:", err)
                    setOptions([])
                } finally {
                    setLoading(false)
                }
            }

            searchRequirements()
        }, 300) // Debounce search

        return () => clearTimeout(searchTimeout)
    }, [searchTerm, projectId])

    const handleSelect = (option: RequirementOption) => {
        setSelectedOption(option)
        onChange({ name: option.displayId, id: option.id })
        setIsOpen(false)
        setSearchTerm("")
    }

    return (
        <div className="mb-4" ref={dropdownRef}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                {/* Selected Value Display */}
                {selectedOption ? (
                    <div
                        className="flex items-center justify-between w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 cursor-pointer"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <div className="flex items-center space-x-2">
                            <span className="text-xs bg-periwinkle px-2 py-0.5 rounded-full text-medium-slate-blue font-mono">
                                {selectedOption.displayId}
                            </span>
                            {/* <span className="truncate">
                                {selectedOption.title}
                            </span> */}
                        </div>
                        <button
                            type="button"
                            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                            onClick={(e) => {
                                e.stopPropagation()
                                setSelectedOption(null)
                                onChange({ name: "Project", id: projectId })
                            }}
                        >
                            ×
                        </button>
                    </div>
                ) : (
                    <input
                        type="text"
                        className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                        placeholder={placeholder}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value)
                            setIsOpen(true)
                        }}
                        onFocus={() => setIsOpen(true)}
                        required={required}
                        name={name}
                    />
                )}

                {/* Dropdown Options */}
                {isOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 shadow-lg rounded-md border border-gray-200 dark:border-gray-700 max-h-60 overflow-auto">
                        {loading ? (
                            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                                Loading...
                            </div>
                        ) : options.length > 0 ? (
                            options.map((option) => (
                                <div
                                    key={option.id}
                                    className="flex items-center px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                                    onClick={() => handleSelect(option)}
                                >
                                    <span className="text-xs bg-periwinkle px-2 py-0.5 rounded-full text-medium-slate-blue font-mono mr-2">
                                        {option.displayId}
                                    </span>
                                    <span className="truncate">
                                        {option.title}
                                    </span>
                                </div>
                            ))
                        ) : searchTerm.length >= 2 ? (
                            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                                No requirements found
                            </div>
                        ) : (
                            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                                Type at least 2 characters to search
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
