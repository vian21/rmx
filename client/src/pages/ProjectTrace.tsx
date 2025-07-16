import { useState, useEffect, useRef } from "react"
import { useParams } from "react-router"
import { Layout, Table, Button } from "../components"

interface RequirementTrace {
    id: string
    displayId: string
    title: string
    dependency: {
        displayId: string
        title: string
    }[]
    children: {
        displayId: string
        title: string
    }[]
}

export function ProjectTracePage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [requirements, setRequirements] = useState<RequirementTrace[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const printContainerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        fetchTraceability()
    }, [projectId])

    const fetchTraceability = async () => {
        try {
            setLoading(true)
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/trace`
            )

            if (!response.ok) {
                return setError("Failed to fetch traceability data")
            }

            const data = await response.json()
            setRequirements(data)
            setError(null)
        } catch (err) {
            console.error("Error fetching traceability data:", err)
            setError(
                "Failed to load traceability data. Please try again later."
            )
        } finally {
            setLoading(false)
        }
    }

    const columns = [
        {
            header: "ID",
            accessor: (item: RequirementTrace) => item.displayId,
            width: "12%",
        },
        {
            header: "Title",
            accessor: (item: RequirementTrace) => item.title,
            width: "60%",
        },
        {
            header: "Dependency",
            accessor: (item: RequirementTrace) =>
                item.dependency.length > 0 ? (
                    item.dependency.map((dep, i) => (
                        <span
                            key={i}
                            className="px-2 py-1 bg-periwinkle dark:bg-gray-700 rounded-md text-sm"
                            title={dep.title}
                        >
                            {dep.displayId}
                        </span>
                    ))
                ) : (
                    <span className="text-gray-500 dark:text-gray-400">
                        None
                    </span>
                ),
            width: "14%",
        },
        {
            header: "Children",
            accessor: (item: RequirementTrace) => (
                <div className="flex flex-wrap gap-2">
                    {item.children.length > 0 ? (
                        item.children.map((child, i) => (
                            <span
                                key={i}
                                className="px-2 py-1 bg-periwinkle dark:bg-gray-700 rounded-md text-sm"
                                title={child.title}
                            >
                                {child.displayId}
                            </span>
                        ))
                    ) : (
                        <span className="text-gray-500 dark:text-gray-400">
                            None
                        </span>
                    )}
                </div>
            ),
            width: "14%",
        },
    ]

    const handlePrint = () => {
        document.body.classList.add("printing")
        const sidebar = document.querySelector("aside")
        const navbar = document.querySelector("nav")

        if (sidebar) sidebar.classList.add("print-hidden")
        if (navbar) navbar.classList.add("print-hidden")

        // Print the document
        window.print()

        // Remove classes after printing
        setTimeout(() => {
            document.body.classList.remove("printing")
            if (sidebar) sidebar.classList.remove("print-hidden")
            if (navbar) navbar.classList.remove("print-hidden")
        }, 500)
    }

    return (
        <Layout showSidebar={true}>
            <div className="print-container" ref={printContainerRef}>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-medium-slate-blue dark:text-periwinkle">
                        Requirements Traceability
                    </h1>
                    <Button className="print-hide" onClick={handlePrint}>
                        Export as PDF
                    </Button>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <div className="w-10 h-10 border-4 border-periwinkle rounded-full border-t-tropical-indigo animate-spin"></div>
                    </div>
                ) : error ? (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
                        <p>{error}</p>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto print:overflow-visible">
                        <Table
                            columns={columns}
                            data={requirements}
                            keyExtractor={(item) => item.displayId}
                        />
                    </div>
                )}
            </div>
        </Layout>
    )
}
