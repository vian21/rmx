import { useState, useEffect, useRef } from "react"

interface RequirementOption {
    id: string
    displayId: string
    title: string
}

interface MultiSelectProps {
    label: string
    projectId: string
    values: string[]
    onChange: (values: string[]) => void
    placeholder?: string
    required?: boolean
    name?: string
}

export function DependencyMultiSelect({
    label,
    projectId,
    values,
    onChange,
    placeholder = "Search requirements...",
    required = false,
    name,
}: MultiSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [options, setOptions] = useState<RequirementOption[]>([])
    const [loading, setLoading] = useState(false)
    const [selectedOptions, setSelectedOptions] = useState<RequirementOption[]>(
        []
    )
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

    // Load selected requirements details when values change
    useEffect(() => {
        const loadSelectedRequirements = async () => {
            if (!values.length) {
                setSelectedOptions([])
                return
            }

            const newSelectedOptions: RequirementOption[] = [...selectedOptions]
            const valuesToFetch = values.filter(
                (value) =>
                    !selectedOptions.some((option) => option.id === value)
            )

            if (!valuesToFetch.length) return

            try {
                // Fetch each requirement that isn't already in selectedOptions
                for (const value of valuesToFetch) {
                    const isDisplayId = value.startsWith("REQ-")

                    if (isDisplayId) {
                        // Search by displayId
                        const response = await fetch(
                            `${process.env.PUBLIC_API}/projects/${projectId}/search/requirements?q=${value}`
                        )

                        if (!response.ok) continue

                        const data = await response.json()
                        const matchingReq = data.find(
                            (req: any) => req.displayId === value
                        )

                        if (matchingReq) {
                            newSelectedOptions.push({
                                id: matchingReq.id,
                                displayId: matchingReq.displayId,
                                title: matchingReq.title,
                            })
                        }
                    } else {
                        // Direct fetch by ID
                        const response = await fetch(
                            `${process.env.PUBLIC_API}/requirements/${value}`
                        )

                        if (!response.ok) continue

                        const req = await response.json()
                        newSelectedOptions.push({
                            id: req.id,
                            displayId: req.displayId,
                            title: req.title,
                        })
                    }
                }

                setSelectedOptions(newSelectedOptions)
            } catch (err) {
                console.error("Error fetching requirements:", err)
            }
        }

        loadSelectedRequirements()
    }, [values, projectId])

    // Search for requirements when searchTerm changes
    useEffect(() => {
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

                    // Filter out already selected options
                    const filteredOptions = data
                        .filter((req: any) => !values.includes(req.id))
                        .map((req: any) => ({
                            id: req.id,
                            displayId: req.displayId,
                            title: req.title,
                        }))

                    setOptions(filteredOptions)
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
    }, [searchTerm, projectId, values])

    const handleSelect = (option: RequirementOption) => {
        const newValues = [...values, option.id]
        onChange(newValues)
        setSelectedOptions([...selectedOptions, option])
        setSearchTerm("")
    }

    const handleRemove = (id: string) => {
        const newValues = values.filter((value) => value !== id)
        const newSelectedOptions = selectedOptions.filter(
            (option) => option.id !== id
        )
        onChange(newValues)
        setSelectedOptions(newSelectedOptions)
    }

    return (
        <div className="mb-4" ref={dropdownRef}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                {/* Selected Values Display */}
                <div className="flex flex-wrap gap-2 mb-2">
                    {selectedOptions.map((option) => (
                        <div
                            key={option.id}
                            className="flex items-center bg-pale-purple dark:bg-gray-700 rounded-full px-3 py-1 text-sm"
                        >
                            <span className="text-xs bg-periwinkle px-2 py-0.5 rounded-full text-medium-slate-blue font-mono mr-1">
                                {option.displayId}
                            </span>
                            <span className="mr-1 truncate max-w-[150px]">
                                {option.title}
                            </span>
                            <button
                                type="button"
                                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                onClick={() => handleRemove(option.id)}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                {/* Search Input */}
                <div className="relative">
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
                        name={name}
                    />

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
        </div>
    )
}
