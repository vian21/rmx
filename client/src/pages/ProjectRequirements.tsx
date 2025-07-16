import { useState, useEffect } from "react"
import { useParams } from "react-router"
import {
    Layout,
    Table,
    Button,
    Modal,
    Input,
    TextArea,
    SearchableDropdown,
    DependencyMultiSelect,
} from "../components"

import {
    RequirementPriority,
    RequirementStatus,
    RequirementType,
} from "../lib/utils"

interface Requirement {
    id: string
    displayId: string
    title: string
    description: string
    priority: RequirementPriority
    status: TaskStatus
}

export function ProjectRequirementsPage() {
    const { id: projectId } = useParams<{ id: string }>()

    const [requirements, setRequirements] = useState<Requirement[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)

    const [parentId, setParentId] = useState({
        name: "Project",
        id: projectId!,
    })
    const [dependencies, setDependencies] = useState<string[]>([])

    if (!projectId) {
        return <div>Project not Found</div>
    }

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
        } finally {
            setLoading(false)
        }
    }

    const handleCreateRequirement = async (form: FormData) => {
        let data: Record<string, string | string[]> = {}
        for (const row of form.entries()) {
            data[row[0]] = row[1]
        }

        data["projectId"] = projectId
        data["parentId"] = parentId.id
        data["dependsOn"] = dependencies

        try {
            const response = await fetch(
                `${process.env.PUBLIC_API}/requirements`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(data),
                }
            )

            if (!response.ok) {
                throw new Error("Failed to create requirement")
            }

            const newRequirement = await response.json()
            setRequirements((prev) => [...prev, newRequirement])
            setShowModal(false)
        } catch (err) {
            console.error("Error creating requirement:", err)
            setError("Error creating requirement:" + err)
            setShowModal(false)
        }
    }

    const columns = [
        {
            header: "ID",
            accessor: (item: Requirement) => (
                <span className="font-mono text-xs bg-periwinkle px-2 py-1 rounded-full text-medium-slate-blue">
                    {item.displayId}
                </span>
            ),
            width: "120px",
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
        {
            header: "Actions",
            accessor: (item: Requirement) => (
                <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                        Edit
                    </button>
                    <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                        View
                    </button>
                </div>
            ),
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
                <form action={handleCreateRequirement}>
                    <Input
                        name="title"
                        label="Requirement Title"
                        placeholder="Enter requirement title"
                        required
                        fullWidth
                    />
                    <TextArea
                        name="description"
                        label="Description"
                        placeholder="Enter requirement description"
                        fullWidth
                    />

                    {/* Parent Requirement Selection */}
                    <SearchableDropdown
                        label="Parent Requirement"
                        projectId={projectId}
                        value={parentId.name}
                        onChange={setParentId}
                        placeholder="Search for a parent requirement..."
                    />

                    {/* Dependencies Multi-Select */}
                    <DependencyMultiSelect
                        label="Dependencies"
                        projectId={projectId}
                        values={dependencies}
                        onChange={setDependencies}
                        placeholder="Search for dependencies..."
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Priority
                            </label>
                            <select
                                name="priority"
                                className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                                defaultValue={RequirementPriority.MEDIUM}
                            >
                                {Object.values(RequirementPriority).map(
                                    (priority) => (
                                        <option key={priority} value={priority}>
                                            {priority}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                                defaultValue={RequirementStatus.DRAFT}
                            >
                                {Object.values(RequirementStatus).map(
                                    (priority) => (
                                        <option key={priority} value={priority}>
                                            {priority}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Type
                        </label>
                        <select
                            name="type"
                            className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                            defaultValue={RequirementType.FUNCTIONAL}
                        >
                            {Object.values(RequirementType).map((priority) => (
                                <option key={priority} value={priority}>
                                    {priority}
                                </option>
                            ))}
                        </select>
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
