// Simple wrapper for Neo4j visualization
import { useState, useEffect, useRef } from "react"
import { useParams } from "react-router"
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
            setError(String(err))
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
