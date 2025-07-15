import { useEffect, useState } from "react"
import {
    Layout,
    Card,
    NewCard,
    Modal,
    Input,
    TextArea,
    Button,
} from "../components"

export function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)

    useEffect(() => {
        fetchProjects()
    }, [])

    const fetchProjects = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${process.env.PUBLIC_API}/projects`)

            if (!response.ok) {
                throw new Error("Failed to fetch projects")
            }

            const data = await response.json()
            setProjects(data)

            setError(null)
        } catch (err) {
            console.error("Error fetching projects:", err)
            setError("Failed to load projects. Please try again later.")
        } finally {
            setLoading(false)
        }
    }

    const handleCreateProject = async (form: FormData) => {
        let data: Record<string, string> = {}
        for (const row of form.entries()) {
            data[row[0]] = row[1]
        }

        try {
            const response = await fetch(`${process.env.PUBLIC_API}/projects`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })

            if (!response.ok) {
                throw new Error("Failed to create project")
            }

            const newProject = await response.json()
            setProjects((prev) => [...prev, newProject])
            setShowModal(false)
        } catch (err) {
            console.error("Error creating project:", err)
            setError("Error creating project:" + err)
        }
    }

    return (
        <Layout showSidebar={false}>
            <div className="container mx-auto">
                <h1 className="text-2xl font-bold mb-6 text-medium-slate-blue dark:text-periwinkle">
                    Projects
                </h1>

                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <div className="w-10 h-10 border-4 border-periwinkle rounded-full border-t-tropical-indigo animate-spin"></div>
                    </div>
                ) : error ? (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
                        <p>{error}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {projects.map((project) => (
                            <Card
                                key={project.id}
                                title={project.name}
                                desc={project.description}
                                link={`/projects/${project.id}`}
                            />
                        ))}
                        <NewCard
                            onClick={() => setShowModal(true)}
                            text="Create New Project"
                        />
                    </div>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Create New Project"
            >
                <form action={handleCreateProject}>
                    <Input
                        name="name"
                        label="Project Title"
                        placeholder="Enter project title"
                        required
                        fullWidth
                    />
                    <TextArea
                        name="description"
                        label="Description"
                        placeholder="Enter project description"
                        required
                        fullWidth
                    />
                    <div className="flex justify-end space-x-4 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">Create Project</Button>
                    </div>
                </form>
            </Modal>
        </Layout>
    )
}
