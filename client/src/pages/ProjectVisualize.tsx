import { useState, useEffect, useRef, useCallback } from "react"
import { useParams } from "react-router"
import { Layout, Button } from "../components"
import ForceGraph2D from "react-force-graph-2d"
import * as d3 from "d3-force"

// Types for the visualization data
interface Node {
    id: string
    name: string
}

interface Relationship {
    source: string
    target: string
}

interface VisualizationData {
    nodes: Node[]
    links: Relationship[]
}

export function ProjectVisualizePage() {
    const { id: projectId } = useParams<{ id: string }>()
    const [data, setData] = useState<VisualizationData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [depth, setDepth] = useState(2)
    const [dimensions, setDimensions] = useState({
        width: window.innerWidth - 50,
        height: 800,
    })

    const graphRef = useRef()

    useEffect(() => {
        fetchGraphData()
    }, [projectId, depth])

    // Handle responsive resizing
    useEffect(() => {
        const handleResize = () => {
            setDimensions({
                width: window.innerWidth - 50,
                height: Math.max(600, window.innerHeight - 250),
            })
        }

        window.addEventListener("resize", handleResize)
        handleResize() // Set initial dimensions

        return () => {
            window.removeEventListener("resize", handleResize)
        }
    }, [])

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
            setData(processData(data))
            setError(null)
        } catch (err) {
            console.error("Error fetching graph data:", err)
            setError(String(err))
        } finally {
            setLoading(false)
        }
    }

    const processData = (data: {
        nodes: []
        relationships: []
    }): VisualizationData => {
        if (!data) return { nodes: [], links: [] }

        const nodes: Node[] = data.nodes.map(
            (node: { id: string; properties: Requirement }, idx: number) => {
                // Add randomized initial positions to help spread nodes
                return {
                    id: node.id,
                    name: node.properties.displayId ?? node.properties.name,
                    // Add a small random offset to help with initial positioning
                    x: 100 + (idx % 5) * 200 + (Math.random() - 0.5) * 100,
                    y:
                        100 +
                        Math.floor(idx / 5) * 200 +
                        (Math.random() - 0.5) * 50,
                }
            }
        )

        const links: Relationship[] = data.relationships.map(
            (rel: { startNode: string; endNode: string }) => ({
                source: rel.startNode,
                target: rel.endNode,
            })
        )

        return {
            nodes,
            links,
        }
    }

    // Implement proper graph fitting functionality
    const fitGraph = useCallback(() => {
        if (!data || !graphRef.current) return

        // Use the zoomToFit method of the ForceGraph instance
        graphRef.current.zoomToFit(400, 50)
    }, [data])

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
                        className="w-80 h-2 rounded-lg cursor-pointer"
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
                    <div className="w-full">
                        <ForceGraph2D
                            ref={graphRef}
                            graphData={data}
                            dagMode="radialout"
                            dagLevelDistance={180} // Much larger distance between levels
                            width={dimensions.width}
                            height={dimensions.height}
                            linkDirectionalArrowLength={12} // Much bigger arrows
                            linkDirectionalArrowRelPos={0.9} // Position at end of link
                            linkWidth={10} // Much thicker links
                            cooldownTicks={10} // More time to stabilize
                            nodeCanvasObject={(node, ctx, globalScale) => {
                                const label = node.name
                                const fontSize = Math.max(16, 24 / globalScale)
                                ctx.font = `bold ${fontSize}px Sans-Serif`
                                const textWidth = ctx.measureText(label).width
                                const textHeight = fontSize
                                const padding = fontSize * 0.4
                                const bckgWidth = textWidth + 2 * padding
                                const bckgHeight = textHeight + 2 * padding

                                // Draw node circle
                                ctx.beginPath()
                                ctx.arc(
                                    node.x,
                                    node.y,
                                    fontSize / 2 + 2,
                                    0,
                                    2 * Math.PI
                                )
                                ctx.fillStyle = "#6366f1"
                                ctx.fill()

                                // Draw label background, centered on node
                                ctx.fillStyle = "rgba(20, 20, 40, 0.9)"
                                ctx.fillRect(
                                    node.x - bckgWidth / 2,
                                    node.y - bckgHeight / 2,
                                    bckgWidth,
                                    bckgHeight
                                )

                                // Draw label, centered on node
                                ctx.textAlign = "center"
                                ctx.textBaseline = "middle"
                                ctx.fillStyle = "#ffffff"
                                ctx.fillText(label, node.x, node.y)

                                // Store background dimensions for pointer interactions
                                node.__bckgDimensions = [bckgWidth, bckgHeight]
                            }}
                            onEngineStop={fitGraph} // Auto-fit when graph stabilizes
                        />
                    </div>
                )}
            </div>
        </Layout>
    )
}
