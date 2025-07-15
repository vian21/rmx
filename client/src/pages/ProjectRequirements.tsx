import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Layout, Table, Button, Modal, Input, TextArea } from "../components"

interface Requirement {
    id: string
    title: string
    description: string
    priority: "high" | "medium" | "low"
    status: "pending" | "in-progress" | "completed" | "blocked"
}

export function ProjectRequirementsPage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [requirements, setRequirements] = useState<Requirement[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "medium",
        status: "pending",
    })

    useEffect(() => {
        fetchRequirements()
    }, [projectId])

    const fetchRequirements = async () => {
        try {
            setLoading(true)
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/requirements`
            )

            if (!response.ok) {
                throw new Error("Failed to fetch requirements")
            }

            const data = await response.json()
            setRequirements(data)
            setError(null)
        } catch (err) {
            console.error("Error fetching requirements:", err)
            setError("Failed to load requirements. Please try again later.")
            // Sample data for development
            setRequirements([
                {
                    id: "1",
                    title: "User Authentication",
                    description: "Implement user login and registration",
                    priority: "high",
                    status: "completed",
                },
                {
                    id: "2",
                    title: "Project Dashboard",
                    description: "Create dashboard to display project stats",
                    priority: "medium",
                    status: "in-progress",
                },
                {
                    id: "3",
                    title: "Export Functionality",
                    description: "Allow exporting requirements to PDF",
                    priority: "low",
                    status: "pending",
                },
            ])
        } finally {
            setLoading(false)
        }
    }

    const handleCreateRequirement = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/requirements`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                }
            )

            if (!response.ok) {
                throw new Error("Failed to create requirement")
            }

            const newRequirement = await response.json()
            setRequirements((prev) => [...prev, newRequirement])
            setShowModal(false)
            setFormData({
                title: "",
                description: "",
                priority: "medium",
                status: "pending",
            })
        } catch (err) {
            console.error("Error creating requirement:", err)
            // For development, add a mock requirement with a random ID
            const mockRequirement = {
                id: Math.random().toString(36).substring(2, 9),
                ...formData,
            } as Requirement
            setRequirements((prev) => [...prev, mockRequirement])
            setShowModal(false)
            setFormData({
                title: "",
                description: "",
                priority: "medium",
                status: "pending",
            })
        }
    }

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const columns = [
        {
            header: "ID",
            accessor: (item: Requirement) => item.id,
            width: "100px",
        },
        {
            header: "Title",
            accessor: (item: Requirement) => item.title,
        },
        {
            header: "Description",
            accessor: (item: Requirement) => item.description,
        },
        {
            header: "Title",
            accessor: "title" as keyof Requirement,
        },
        {
            header: "Description",
            accessor: "description" as keyof Requirement,
        },
        {
            header: "Title",
            accessor: "title",
        },
        {
            header: "Description",
            accessor: "description",
        },
        {
            header: "Priority",
            accessor: (item: Requirement) => {
                const colors = {
                    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
                    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
                    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
                }

                return (
                    <span
                        className={`px-2 py-1 rounded-full text-xs ${colors[item.priority]}`}
                    >
                        {item.priority}
                    </span>
                )
            },
        },
        {
            header: "Status",
            accessor: (item: Requirement) => {
                const colors = {
                    pending:
                        "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
                    "in-progress":
                        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
                    completed:
                        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
                    blocked:
                        "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
                }

                return (
                    <span
                        className={`px-2 py-1 rounded-full text-xs ${colors[item.status]}`}
                    >
                        {item.status}
                    </span>
                )
            },
        },
    ]

    return (
        <Layout>
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-medium-slate-blue dark:text-periwinkle">
                        Project Requirements
                    </h1>
                    <Button onClick={() => setShowModal(true)}>
                        Add Requirement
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

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Add New Requirement"
            >
                <form onSubmit={handleCreateRequirement}>
                    <Input
                        name="title"
                        label="Requirement Title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter requirement title"
                        required
                        fullWidth
                    />
                    <TextArea
                        name="description"
                        label="Description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter requirement description"
                        required
                        fullWidth
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Priority
                            </label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                            >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="blocked">Blocked</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">Add Requirement</Button>
                    </div>
                </form>
            </Modal>
        </Layout>
    )
}
