// Simple wrapper for Neo4j visualization
import { useState, useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { Layout, Button } from "../components"

// Types for the visualization data
interface Node {
    id: string
    labels: string[]
    properties: Record<string, any>
}

interface Relationship {
    id: string
    type: string
    startNode: string
    endNode: string
    properties: Record<string, any>
}

interface VisualizationData {
    nodes: Node[]
    relationships: Relationship[]
}

export function ProjectVisualizePage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [data, setData] = useState<VisualizationData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [depth, setDepth] = useState(2)
    const graphRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        fetchGraphData()
    }, [projectId, depth])

    useEffect(() => {
        // This is where we would initialize a Neo4j visualization library
        // For now, we're just displaying a placeholder
        if (data && graphRef.current) {
            renderGraph()
        }
    }, [data])

    const fetchGraphData = async () => {
        try {
            setLoading(true)
            const response = await fetch(
                `${process.env.PUBLIC_API}/projects/${projectId}/graph?depth=${depth}`
            )

            if (!response.ok) {
                throw new Error("Failed to fetch graph data")
            }

            const data = await response.json()
            setData(data)
            setError(null)
        } catch (err) {
            console.error("Error fetching graph data:", err)
            setError("Failed to load graph data. Please try again later.")

            // Mock data for development
            setData({
                nodes: [
                    {
                        id: "1",
                        labels: ["Project"],
                        properties: { name: "Sample Project", id: projectId },
                    },
                    {
                        id: "2",
                        labels: ["Requirement"],
                        properties: {
                            name: "User Authentication",
                            id: "req-1",
                        },
                    },
                    {
                        id: "3",
                        labels: ["Requirement"],
                        properties: { name: "Project Dashboard", id: "req-2" },
                    },
                    {
                        id: "4",
                        labels: ["Task"],
                        properties: { name: "Setup Login Form", id: "task-1" },
                    },
                    {
                        id: "5",
                        labels: ["Task"],
                        properties: {
                            name: "Create Dashboard Layout",
                            id: "task-2",
                        },
                    },
                ],
                relationships: [
                    {
                        id: "r1",
                        type: "HAS_REQUIREMENT",
                        startNode: "1",
                        endNode: "2",
                        properties: {},
                    },
                    {
                        id: "r2",
                        type: "HAS_REQUIREMENT",
                        startNode: "1",
                        endNode: "3",
                        properties: {},
                    },
                    {
                        id: "r3",
                        type: "IMPLEMENTS",
                        startNode: "4",
                        endNode: "2",
                        properties: {},
                    },
                    {
                        id: "r4",
                        type: "IMPLEMENTS",
                        startNode: "5",
                        endNode: "3",
                        properties: {},
                    },
                ],
            })
        } finally {
            setLoading(false)
        }
    }

    const renderGraph = () => {
        // This is a placeholder for the actual Neo4j graph rendering
        // In a real application, you would use a library like neovis.js or D3.js
        if (!graphRef.current || !data) return

        const container = graphRef.current

        // Simple visualization placeholder
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full">
                <p class="text-medium-slate-blue dark:text-periwinkle mb-4">
                    Graph Visualization Placeholder
                </p>
                <div class="text-sm text-gray-700 dark:text-gray-300">
                    <p>Project with ${data.nodes.length} nodes and ${data.relationships.length} relationships</p>
                    <p>Depth: ${depth}</p>
                </div>
            </div>
        `
    }

    const fitGraph = () => {
        // This function would interact with the visualization library to fit the graph
        console.log("Fit graph to screen")
        renderGraph()
    }

    return (
        <Layout>
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-medium-slate-blue dark:text-periwinkle">
                        Project Visualization
                    </h1>
                    <Button onClick={fitGraph}>Fit to Screen</Button>
                </div>

                <div className="mb-6">
                    <label
                        htmlFor="depth-slider"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                    >
                        Graph Depth: {depth}
                    </label>
                    <input
                        id="depth-slider"
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={depth}
                        onChange={(e) => setDepth(parseInt(e.target.value))}
                        className="w-full h-2 bg-periwinkle rounded-lg appearance-none cursor-pointer"
                    />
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
                    <div
                        ref={graphRef}
                        className="w-full h-[600px] border-2 border-periwinkle dark:border-gray-700 rounded-lg bg-magnolia dark:bg-gray-800"
                    >
                        {/* Graph will be rendered here */}
                    </div>
                )}
            </div>
        </Layout>
    )
}
