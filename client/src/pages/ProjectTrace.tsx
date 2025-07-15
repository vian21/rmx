import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Layout, Table, Button } from "../components"

interface RequirementTrace {
    id: string
    title: string
    dependency: string | null
    children: string[]
}

export function ProjectTracePage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [requirements, setRequirements] = useState<RequirementTrace[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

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
                throw new Error("Failed to fetch traceability data")
            }

            const data = await response.json()
            setRequirements(data)
            setError(null)
        } catch (err) {
            console.error("Error fetching traceability data:", err)
            setError(
                "Failed to load traceability data. Please try again later."
            )

            // Sample data for development
            setRequirements([
                {
                    id: "REQ-001",
                    title: "User Authentication",
                    dependency: null,
                    children: ["REQ-003", "REQ-004"],
                },
                {
                    id: "REQ-002",
                    title: "Project Dashboard",
                    dependency: null,
                    children: [],
                },
                {
                    id: "REQ-003",
                    title: "User Registration",
                    dependency: "REQ-001",
                    children: [],
                },
                {
                    id: "REQ-004",
                    title: "Password Recovery",
                    dependency: "REQ-001",
                    children: [],
                },
            ])
        } finally {
            setLoading(false)
        }
    }

    const columns = [
        {
            header: "ID",
            accessor: (item: RequirementTrace) => item.id,
            width: "120px",
        },
        {
            header: "Title",
            accessor: (item: RequirementTrace) => item.title,
        },
        {
            header: "Dependency",
            accessor: (item: RequirementTrace) =>
                item.dependency ? (
                    <span className="px-2 py-1 bg-pale-purple dark:bg-gray-700 rounded-md text-sm">
                        {item.dependency}
                    </span>
                ) : (
                    <span className="text-gray-500 dark:text-gray-400">
                        None
                    </span>
                ),
        },
        {
            header: "Children",
            accessor: (item: RequirementTrace) => (
                <div className="flex flex-wrap gap-2">
                    {item.children.length > 0 ? (
                        item.children.map((child) => (
                            <span
                                key={child}
                                className="px-2 py-1 bg-periwinkle dark:bg-gray-700 rounded-md text-sm"
                            >
                                {child}
                            </span>
                        ))
                    ) : (
                        <span className="text-gray-500 dark:text-gray-400">
                            None
                        </span>
                    )}
                </div>
            ),
        },
    ]

    return (
        <Layout>
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-medium-slate-blue dark:text-periwinkle">
                        Requirements Traceability
                    </h1>
                    <Button onClick={() => window.print()}>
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
                    <Table
                        columns={columns}
                        data={requirements}
                        keyExtractor={(item) => item.id}
                    />
                )}
            </div>
        </Layout>
    )
}
