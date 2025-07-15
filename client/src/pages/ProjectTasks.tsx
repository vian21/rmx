import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Layout, Table, Button, Modal, Input, TextArea } from "../components"

interface Task {
    id: string
    title: string
    description: string
    requirementId: string
    assignee: string
    status: "todo" | "in-progress" | "done" | "blocked"
}

interface Requirement {
    id: string
    title: string
}

export function ProjectTasksPage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [tasks, setTasks] = useState<Task[]>([])
    const [requirements, setRequirements] = useState<Requirement[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        requirementId: "",
        assignee: "",
        status: "todo",
    })

    useEffect(() => {
        Promise.all([fetchTasks(), fetchRequirements()]).then(() =>
            setLoading(false)
        )
    }, [projectId])

    const fetchTasks = async () => {
        try {
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/tasks`
            )

            if (!response.ok) {
                throw new Error("Failed to fetch tasks")
            }

            const data = await response.json()
            setTasks(data)
            setError(null)
        } catch (err) {
            console.error("Error fetching tasks:", err)
            setError("Failed to load tasks. Please try again later.")

            // Sample data for development
            setTasks([
                {
                    id: "TASK-001",
                    title: "Implement Login Form",
                    description:
                        "Create a login form with email and password fields",
                    requirementId: "REQ-001",
                    assignee: "John Doe",
                    status: "done",
                },
                {
                    id: "TASK-002",
                    title: "Implement Registration Form",
                    description: "Create a registration form with validation",
                    requirementId: "REQ-003",
                    assignee: "Jane Smith",
                    status: "in-progress",
                },
                {
                    id: "TASK-003",
                    title: "Setup Dashboard Layout",
                    description:
                        "Create responsive dashboard layout with sidebar",
                    requirementId: "REQ-002",
                    assignee: "",
                    status: "todo",
                },
            ])
        }
    }

    const fetchRequirements = async () => {
        try {
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/requirements`
            )

            if (!response.ok) {
                throw new Error("Failed to fetch requirements")
            }

            const data = await response.json()
            setRequirements(data)
        } catch (err) {
            console.error("Error fetching requirements:", err)

            // Sample data for development
            setRequirements([
                { id: "REQ-001", title: "User Authentication" },
                { id: "REQ-002", title: "Project Dashboard" },
                { id: "REQ-003", title: "User Registration" },
            ])
        }
    }

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/tasks`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                }
            )

            if (!response.ok) {
                throw new Error("Failed to create task")
            }

            const newTask = await response.json()
            setTasks((prev) => [...prev, newTask])
            setShowModal(false)
            resetForm()
        } catch (err) {
            console.error("Error creating task:", err)

            // For development, add a mock task with a random ID
            const mockTask = {
                id: `TASK-${Math.floor(Math.random() * 1000)
                    .toString()
                    .padStart(3, "0")}`,
                ...formData,
            } as Task

            setTasks((prev) => [...prev, mockTask])
            setShowModal(false)
            resetForm()
        }
    }

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            requirementId: "",
            assignee: "",
            status: "todo",
        })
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
            accessor: (item: Task) => item.id,
            width: "100px",
        },
        {
            header: "Title",
            accessor: (item: Task) => item.title,
        },
        {
            header: "Description",
            accessor: (item: Task) => item.description,
        },
        {
            header: "Requirement",
            accessor: (item: Task) => {
                const req = requirements.find(
                    (r) => r.id === item.requirementId
                )
                return req ? (
                    <span className="px-2 py-1 bg-pale-purple dark:bg-gray-700 rounded-md text-sm">
                        {req.title} ({item.requirementId})
                    </span>
                ) : (
                    item.requirementId
                )
            },
        },
        {
            header: "Assignee",
            accessor: (item: Task) => item.assignee || "Unassigned",
        },
        {
            header: "Status",
            accessor: (item: Task) => {
                const colors = {
                    todo: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
                    "in-progress":
                        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
                    done: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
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
                        Project Tasks
                    </h1>
                    <Button onClick={() => setShowModal(true)}>
                        Create Task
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
                        data={tasks}
                        keyExtractor={(item) => item.id}
                    />
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Create New Task"
            >
                <form onSubmit={handleCreateTask}>
                    <Input
                        name="title"
                        label="Task Title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter task title"
                        required
                        fullWidth
                    />
                    <TextArea
                        name="description"
                        label="Description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter task description"
                        required
                        fullWidth
                    />
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Requirement
                        </label>
                        <select
                            name="requirementId"
                            value={formData.requirementId}
                            onChange={handleChange}
                            className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                            required
                        >
                            <option value="">Select a requirement</option>
                            {requirements.map((req) => (
                                <option key={req.id} value={req.id}>
                                    {req.title} ({req.id})
                                </option>
                            ))}
                        </select>
                    </div>
                    <Input
                        name="assignee"
                        label="Assignee"
                        value={formData.assignee}
                        onChange={handleChange}
                        placeholder="Enter assignee name (optional)"
                        fullWidth
                    />
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Status
                        </label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                        >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                            <option value="blocked">Blocked</option>
                        </select>
                    </div>
                    <div className="flex justify-end space-x-4 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">Create Task</Button>
                    </div>
                </form>
            </Modal>
        </Layout>
    )
}
