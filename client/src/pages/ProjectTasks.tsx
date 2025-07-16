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
} from "../components"
import { TaskStatus } from "@/lib/utils"

interface Task {
    id: string
    displayId: string
    title: string
    description: string
    requirementId: string
    assignee: string
    status: "todo" | "in-progress" | "done" | "blocked"
}

interface Requirement {
    id: string
    displayId: string
    title: string
}

export function ProjectTasksPage() {
    const { id: projectId } = useParams<{ id: string }>()

    const [tasks, setTasks] = useState<Task[]>([])
    const [requirements, setRequirements] = useState<Requirement[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)

    const [parentId, setParentId] = useState({
        name: "",
        id: "",
    })

    if (!projectId) {
        return <div>Project not found!</div>
    }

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
            setError("Error fetching requirements:" + err)
        }
    }

    const handleCreateTask = async (form: FormData) => {
        let data: Record<string, string> = {}
        for (const row of form.entries()) {
            data[row[0]] = row[1]
        }

        data["requirementId"] = parentId.id

        try {
            const response = await fetch(`${process.env.PUBLIC_API}/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })

            if (!response.ok) {
                throw new Error("Failed to create task")
            }

            const newTask = await response.json()
            setTasks((prev) => [...prev, newTask])
            setShowModal(false)
        } catch (err) {
            console.error("Error creating task:", err)
            setError("Error creating task:" + err)
            setShowModal(false)
        }
    }

    const columns = [
        {
            header: "ID",
            accessor: (item: Task) => (
                <span className="font-mono text-xs bg-periwinkle px-2 py-1 rounded-full text-medium-slate-blue">
                    {item.displayId}
                </span>
            ),
            width: "120px",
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
                    <div className="flex items-center">
                        <span className="font-mono text-xs bg-periwinkle px-2 py-1 rounded-full text-medium-slate-blue mr-2">
                            {req.displayId}
                        </span>
                        <span className="text-sm">{req.title}</span>
                    </div>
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
                <form action={handleCreateTask}>
                    <Input
                        name="title"
                        label="Task Title"
                        placeholder="Enter task title"
                        required
                        fullWidth
                    />
                    <TextArea
                        name="description"
                        label="Description"
                        placeholder="Enter task description"
                        fullWidth
                    />

                    <SearchableDropdown
                        label="Requirement"
                        projectId={projectId}
                        value={parentId.name}
                        onChange={setParentId}
                        placeholder="Search for a requirement..."
                        required
                    />

                    <Input
                        name="assignee"
                        label="Assignee"
                        placeholder="Enter assignee name (optional)"
                        fullWidth
                    />

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Status
                        </label>
                        <select
                            name="status"
                            className="w-full border-2 border-pale-purple dark:border-gray-600 rounded-md px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-medium-slate-blue dark:focus:border-tropical-indigo focus:outline-none"
                            defaultValue={TaskStatus.TODO}
                        >
                            {Object.values(TaskStatus).map((priority) => (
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
                        <Button type="submit">Create Task</Button>
                    </div>
                </form>
            </Modal>
        </Layout>
    )
}
