import {
    RequirementStatus,
    RequirementType,
    TaskStatus,
} from "../client/src/lib/utils"
import db from "./db"
import {
    ClientResponse,
    createErrorResponse,
    handleDatabaseError,
} from "./utils"

// API server
const server = Bun.serve({
    port: process.env.SERVER_PORT || 3000,

    // New routes syntax for cleaner routing
    routes: {
        "/api": new ClientResponse("Welcome to our API"),

        // Projects endpoints
        "/api/projects": {
            GET: getProjects,
            POST: createProject,
        },

        "/api/projects/:id": {
            GET: (req) => getProject(req.params.id),
        },

        "/api/projects/:id/requirements": {
            GET: (req) => getProjectRequirements(req.params.id),
        },

        // Requirements endpoints
        "/api/requirements": {
            POST: createRequirement,
        },

        "/api/requirements/:id": {
            GET: (req) => getRequirement(req.params.id),
            PUT: (req) => updateRequirement(req.params.id, req),
        },

        "/api/requirements/:id/tasks": {
            GET: (req) => getRequirementTasks(req.params.id),
        },

        "/api/requirements/:id/children": {
            GET: (req) => getChildrenRequirements(req.params.id),
        },

        "/api/requirements/:id/related": {
            GET: (req) => getRelatedRequirements(req.params.id),
        },

        // Tasks endpoints
        "/api/projects/:id/tasks": {
            GET: () => getProjectTasks(),
        },

        "/api/tasks": {
            POST: createTask,
        },

        "/api/tasks/:id": {
            PUT: (req) => updateTask(req.params.id, req),
        },

        // Coverage endpoint
        "/api/coverage/:projectId": {
            GET: (req) => getRequirementCoverage(req.params.projectId),
        },

        // Search endpoints
        "/api/projects/:id/search/requirements": {
            GET: (req) => {
                const url = new URL(req.url)
                return searchRequirements(req.params.id, url.searchParams)
            },
        },

        // Graph and Traceability endpoints
        "/api/projects/:id/graph": {
            GET: (req) => {
                const url = new URL(req.url)
                const depth = parseInt(url.searchParams.get("depth") ?? "2")

                const entityTypes = url.searchParams
                    .get("entityTypes")
                    ?.split(",")
                const relationshipTypes = url.searchParams
                    .get("relationshipTypes")
                    ?.split(",")

                return getProjectGraph(
                    req.params.id,
                    depth,
                    entityTypes,
                    relationshipTypes
                )
            },
        },

        "/api/projects/:id/trace": {
            GET: (req) => {
                const url = new URL(req.url)

                const includeTasks =
                    url.searchParams.get("includeTasks") === "true"

                return getProjectTrace(req.params.id, includeTasks)
            },
        },

        // Preflight CORS requests
        "/api/*": {
            OPTIONS: () => new ClientResponse(""),
        },
    },

    // Fallback for all non-API routes
    fetch(_req) {
        return new ClientResponse("Not Found", { status: 404 })
    },
})

console.log(`Server running at http://localhost:${server.port}`)

// Project handlers
async function getProjects(): Promise<Response> {
    try {
        const result = await db.executeQuery(`
            MATCH (p:Project)
            RETURN p
            ORDER BY p.createdAt DESC
        `)

        const projects = result.records.map((record) => {
            const projectNode = record.get("p")
            return projectNode?.properties as Project
        })

        return new ClientResponse(JSON.stringify(projects), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function createProject(req: Request): Promise<Response> {
    try {
        const contentLength = req.headers.get("content-length")
        if (!contentLength || contentLength == "0") {
            return createErrorResponse("Request Body empty", 400)
        }

        const data = (await req.json()) as Partial<Project>

        if (!data.name) {
            return createErrorResponse("Project name is required", 400, data)
        }

        const timestamp = new Date().toISOString()
        const projectId = crypto.randomUUID()

        const result = await db.executeQuery(
            `
            CREATE (p:Project {
                id: $id,
                name: $name,
                description: $description,
                createdAt: $createdAt,
                updatedAt: $updatedAt,
                status: $status,
                owner: $owner,
                requirementCount: $requirementCount,
                taskCount: $taskCount
            })
            RETURN p
        `,
            {
                id: projectId,
                name: data.name,
                description: data.description || "",
                createdAt: timestamp,
                updatedAt: timestamp,
                status: data.status || "ACTIVE",
                owner: data.owner || "",
                requirementCount: 0,
                taskCount: 0,
            }
        )

        const project = result.records[0]?.get("p")?.properties as Project

        return new ClientResponse(JSON.stringify(project), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getProject(id: string): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $id})
            RETURN p
        `,
            { id }
        )

        if (result.records.length === 0) {
            return createErrorResponse("Project not found", 404, { id })
        }

        const project = result.records[0]?.get("p")?.properties as Project

        return new ClientResponse(JSON.stringify(project), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getProjectRequirements(projectId: string): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            MATCH (r:Requirement)
            WHERE (p)-[:HAS_REQUIREMENT]->(r) 
               OR (p)-[:HAS_REQUIREMENT]->()-[:HAS_SUB_REQUIREMENT*1..]->(r)
            RETURN DISTINCT r
            ORDER BY r.displayId
            `,
            { projectId }
        )

        const requirements = result.records.map((record) => {
            return record.get("r")?.properties as Requirement
        })

        return new ClientResponse(JSON.stringify(requirements), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Requirement handlers
async function createRequirement(req: Request): Promise<Response> {
    try {
        const contentLength = req.headers.get("content-length")
        if (!contentLength || contentLength == "0") {
            return createErrorResponse("Request Body empty", 400)
        }

        const data = (await req.json()) as Partial<Requirement> & {
            projectId: string
            parentId: string
            dependsOn?: string[] // Array of UUIDs
        }

        if (!data.title || !data.projectId || !data.parentId) {
            return createErrorResponse(
                "Requirement title, projectId and parentId are required",
                400,
                data
            )
        }

        const timestamp = new Date().toISOString()
        const requirementId = crypto.randomUUID()

        // Preamble: check if the project exists
        const projectCheck = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            RETURN p
        `,
            { projectId: data.projectId }
        )

        if (projectCheck.records.length === 0) {
            return createErrorResponse("Project not found", 404, {
                projectId: data.projectId,
            })
        }

        // 1. Create Requirement Node
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            SET p.requirementCount = p.requirementCount + 1
            WITH p, p.requirementCount AS newCount
            CREATE (r:Requirement {
                id: $id,
                displayId: 'REQ-' + newCount,
                title: $title,
                description: $description,
                type: $type,
                priority: $priority,
                status: $status,
                createdAt: $createdAt,
                updatedAt: $updatedAt,
                version: $version
            })
            RETURN r
        `,
            {
                projectId: data.projectId,
                id: requirementId,
                title: data.title,
                description: data.description || "",
                type: data.type || RequirementType.FUNCTIONAL,
                priority: data.priority,
                status: data.status || RequirementStatus.DRAFT,
                createdAt: timestamp,
                updatedAt: timestamp,
                version: "1.0",
            }
        )

        const requirement = result.records[0]?.get("r")
            ?.properties as Requirement

        // 2. Create relationship
        // Parent is Project
        if (data.parentId === data.projectId) {
            await db.executeQuery(
                `
                  MATCH (p:Project {id: $projectId})
                  MATCH (r:Requirement {id: $requirementId})
                  CREATE (p)-[:HAS_REQUIREMENT]->(r)
                  RETURN r
                `,
                {
                    projectId: data.projectId,
                    requirementId: requirementId,
                }
            )
        } else {
            // Parent is not Project.
            await db.executeQuery(
                `
                    MATCH (parent:Requirement {id: $parentId})
                    MATCH (child:Requirement {id: $childId})
                    CREATE (parent)-[:HAS_SUB_REQUIREMENT]->(child)
                    RETURN child
                `,
                {
                    parentId: data.parentId,
                    childId: requirementId,
                }
            )
        }

        // 3. Set dependencies
        if (Array.isArray(data.dependsOn) && data.dependsOn.length > 0) {
            for (const dependencyId of data.dependsOn) {
                // Try to find the dependency by ID
                await db.executeQuery(
                    `
                        MATCH (dep:Requirement {id: $depId})
                        MATCH (req:Requirement {id: $reqId})
                        CREATE (req)-[:DEPENDS_ON]->(dep)
                        RETURN re`,
                    {
                        depId: dependencyId,
                        reqId: requirementId,
                    }
                )
            }
        }

        return new ClientResponse(JSON.stringify(requirement), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getRequirement(id: string): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $id})
            RETURN r
        `,
            { id }
        )

        if (result.records.length === 0) {
            return createErrorResponse("Requirement not found", 404, id)
        }

        const requirement = result.records[0]?.get("r")
            ?.properties as Requirement

        return new ClientResponse(JSON.stringify(requirement), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getRequirementTasks(requirementId: string): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $requirementId})<-[:SATISFIES]-(t:Task)
            RETURN t
        `,
            { requirementId }
        )

        const tasks = result.records.map((record) => {
            return record.get("t")?.properties as Task
        })

        return new ClientResponse(JSON.stringify(tasks), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function updateRequirement(id: string, req: Request): Promise<Response> {
    try {
        const contentLength = req.headers.get("content-length")
        if (!contentLength || contentLength == "0") {
            return createErrorResponse("Request Body empty", 400)
        }

        const data = (await req.json()) as Partial<Requirement>

        // Ensure the requirement exists
        const requirementCheck = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $id})
            RETURN r
        `,
            { id }
        )

        if (requirementCheck.records.length === 0) {
            return createErrorResponse("Requirement not found", 404, { id })
        }

        const timestamp = new Date().toISOString()

        // Build dynamic update query based on provided fields
        let updateParts: string[] = []
        const params: Record<string, any> = { id }

        for (const property of Object.keys(data) as Array<keyof Requirement>) {
            updateParts.push(`r.${property} = $${property}`)
            params[property] = data[property]
        }

        // Always update the updatedAt timestamp
        updateParts.push("r.updatedAt = $updatedAt")
        params.updatedAt = timestamp

        const updateQuery = `
            MATCH (r:Requirement {id: $id})
            SET ${updateParts.join(", ")}
            RETURN r
        `

        const result = await db.executeQuery(updateQuery, params)
        const requirement = result.records[0]?.get("r")
            ?.properties as Requirement

        return new ClientResponse(JSON.stringify(requirement), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getChildrenRequirements(
    requirementId: string
): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $requirementId})-[:HAS_SUB_REQUIREMENT]->(child:Requirement)
            RETURN child
        `,
            { requirementId }
        )

        const children = result.records.map((record) => {
            return record.get("child")?.properties as Requirement
        })

        return new ClientResponse(JSON.stringify(children), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function getRelatedRequirements(
    requirementId: string
): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $requirementId})-[:DEPENDS_ON]-(related:Requirement)
            RETURN related
            `,
            { requirementId }
        )

        const related = result.records.map((record) => {
            return record.get("related")?.properties as Requirement
        })

        return new ClientResponse(JSON.stringify(related), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Search for requirements by displayId or title
async function searchRequirements(
    projectId: string,
    queryParams: URLSearchParams
): Promise<Response> {
    try {
        const searchTerm = queryParams.get("q")

        if (!searchTerm || searchTerm.length < 2) {
            return createErrorResponse(
                "Search term must be at least 2 characters",
                400
            )
        }

        // Search for requirements by displayId or title
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            MATCH (r:Requirement)
            WHERE (p)-[:HAS_REQUIREMENT*]->(r:Requirement)
               OR (p)-[:HAS_REQUIREMENT]->()-[:HAS_SUB_REQUIREMENT*1..]->(r)
               AND toLower(r.displayId) CONTAINS toLower($searchTerm) OR toLower(r.title) CONTAINS toLower($searchTerm)
            RETURN r
            LIMIT 10
            `,
            {
                projectId,
                searchTerm,
            }
        )

        const requirements = result.records.map((record) => {
            return record.get("r")?.properties as Requirement
        })

        return new ClientResponse(JSON.stringify(requirements), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Task handlers
async function getProjectTasks(): Promise<Response> {
    try {
        const result = await db.executeQuery(
            `
            MATCH (t)-[:SATISFIES]->(r:Requirement)
            RETURN t
            `
        )

        const tasks = result.records.map((record) => {
            return record.get("t")?.properties as Task
        })

        return new ClientResponse(JSON.stringify(tasks), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function createTask(req: Request): Promise<Response> {
    try {
        const contentLength = req.headers.get("content-length")
        if (!contentLength || contentLength == "0") {
            return createErrorResponse("Request Body empty", 400)
        }

        const data = (await req.json()) as Partial<Task> & {
            requirementId: string
        }

        if (!data.title || !data.requirementId) {
            return createErrorResponse(
                "Task title and requirementId are required",
                400,
                data
            )
        }

        const timestamp = new Date().toISOString()
        const taskId = crypto.randomUUID()

        // First, check if the requirement exists
        const reqCheck = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $requirementId})
            RETURN r
            `,
            { requirementId: data.requirementId }
        )

        if (reqCheck.records.length === 0) {
            return createErrorResponse("Requirement not found", 404, {
                id: data.requirementId,
            })
        }

        // First get the project for this requirement to update the task counter
        const projectResult = await db.executeQuery(
            `
            MATCH (p:Project)-[:HAS_REQUIREMENT*]->(r:Requirement {id: $requirementId})
            RETURN p LIMIT 1
            `,
            { requirementId: data.requirementId }
        )

        if (projectResult.records.length === 0) {
            return createErrorResponse(
                "Could not find project for requirement",
                404
            )
        }

        const project = projectResult.records[0]?.get("p")
        if (!project) {
            return createErrorResponse("Project for requirement not found", 404)
        }
        const projectId = project.properties.id

        // Create the task and link it to the requirement, using atomic counter increment
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            SET p.taskCount = p.taskCount + 1
            WITH p, p.taskCount AS newCount
            MATCH (r:Requirement {id: $requirementId})
            CREATE (t:Task {
                id: $id,
                displayId: 'TASK-' + newCount,
                title: $title,
                description: $description,
                assignee: $assignee,
                status: $status,
                createdAt: $createdAt,
                updatedAt: $updatedAt
            })
            CREATE (t)-[:SATISFIES]->(r)
            RETURN t
            `,
            {
                projectId: projectId,
                requirementId: data.requirementId,
                id: taskId,
                title: data.title,
                description: data.description || "",
                assignee: data.assignee || "",
                status: data.status || TaskStatus.TODO,
                createdAt: timestamp,
                updatedAt: timestamp,
            }
        )

        const task = result.records[0]?.get("t")?.properties as Task

        return new ClientResponse(JSON.stringify(task), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

async function updateTask(id: string, req: Request): Promise<Response> {
    try {
        const contentLength = req.headers.get("content-length")
        if (!contentLength || contentLength == "0") {
            return createErrorResponse("Request Body empty", 400)
        }

        const data = (await req.json()) as Partial<Task>

        // Ensure the task exists
        const taskCheck = await db.executeQuery(
            `
            MATCH (t:Task {id: $id})
            RETURN t
            `,
            { id }
        )

        if (taskCheck.records.length === 0) {
            return createErrorResponse("Task not found", 404, { id })
        }

        const timestamp = new Date().toISOString()

        // Build dynamic update query based on provided fields
        let updateParts: string[] = []
        const params: Record<string, any> = { id }

        for (const property of Object.keys(data) as Array<keyof Task>) {
            updateParts.push(`t.${property} = $${property}`)
            params[property] = data[property]
        }

        // Always update the updatedAt timestamp
        updateParts.push("t.updatedAt = $updatedAt")
        params.updatedAt = timestamp

        const updateQuery = `
            MATCH (t:Task {id: $id})
            SET ${updateParts.join(", ")}
            RETURN t
            `
        const result = await db.executeQuery(updateQuery, params)
        const task = result.records[0]?.get("t")?.properties as Task

        return new ClientResponse(JSON.stringify(task), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Coverage report handler
async function getRequirementCoverage(projectId: string): Promise<Response> {
    try {
        // Check if project exists
        const projectCheck = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            RETURN p
            `,
            { projectId }
        )

        if (projectCheck.records.length === 0) {
            return createErrorResponse("Project not found", 404, { projectId })
        }

        // Get total requirements count
        const totalReqResult = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})-[:HAS_REQUIREMENT]->(r:Requirement)
            RETURN count(r) as total
            `,
            { projectId }
        )

        const totalRequirements =
            totalReqResult.records[0]?.get("total")?.toNumber() || 0

        // Get requirements with tasks
        const satisfiedReqResult = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})-[:HAS_REQUIREMENT]->(r:Requirement)<-[:SATISFIES]-(t:Task)
            RETURN r.id as id, r.title as title, count(t) as taskCount
            `,
            { projectId }
        )

        const satisfiedRequirements = satisfiedReqResult.records.length
        const coverage =
            totalRequirements > 0
                ? satisfiedRequirements / totalRequirements
                : 0

        const requirementDetails = satisfiedReqResult.records.map((record) => ({
            id: record.get("id"),
            title: record.get("title"),
            tasks: record.get("taskCount")?.toNumber() || 0,
        }))

        const report: CoverageReport = {
            projectId,
            totalRequirements,
            satisfiedRequirements,
            coverage,
            requirementDetails,
        }

        return new ClientResponse(JSON.stringify(report), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}
// Project Trace handler
async function getProjectTrace(
    projectId: string,
    includeTasks: boolean = false
): Promise<Response> {
    try {
        // Check if project exists
        const projectCheck = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            RETURN p
            `,
            { projectId }
        )

        if (projectCheck.records.length === 0) {
            return createErrorResponse("Project not found", 404, { projectId })
        }

        // Get requirements with their basic traceability info
        const requirementsQuery = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            MATCH (r:Requirement)
            WHERE (p)-[:HAS_REQUIREMENT*1..20]->(r)
               OR (p)-[:HAS_REQUIREMENT*1..20]->()-[:HAS_SUB_REQUIREMENT*1..20]->(r)
            OPTIONAL MATCH (r)-[:DEPENDS_ON]->(dependency:Requirement)
            OPTIONAL MATCH (r)-[:HAS_SUB_REQUIREMENT]->(child:Requirement)
            RETURN
                r.id as id,
                r.displayId as displayId,
                r.title as title,
                collect(DISTINCT CASE
                    WHEN dependency IS NOT NULL
                    THEN {displayId: dependency.displayId, title: dependency.title}
                    ELSE NULL
                END) as dependencies,
                collect(DISTINCT CASE
                    WHEN child IS NOT NULL
                    THEN {displayId: child.displayId, title: child.title}
                    ELSE NULL
                END) as children
            ORDER BY r.displayId
            `,
            { projectId }
        )

        // Transform results to match the RequirementTrace interface
        const requirements = requirementsQuery.records.map((record) => {
            return {
                id: record.get("id"),
                displayId: record.get("displayId"),
                title: record.get("title"),
                dependency: record
                    .get("dependencies")
                    .filter((dep) => dep !== null), // Filter out null values
                children: record
                    .get("children")
                    .filter((child) => child !== null), // Filter out null values
            }
        })
        return new ClientResponse(JSON.stringify(requirements), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Project Graph handler
async function getProjectGraph(
    projectId: string,
    depth: number = 2,
    entityTypes: string[] | null = null,
    relationshipTypes: string[] | null = null
): Promise<Response> {
    try {
        // Validate depth parameter
        if (depth < 1 || depth > 5) {
            return createErrorResponse("Depth must be between 1 and 5", 400, {
                providedDepth: depth,
            })
        }

        // Check if project exists
        const projectCheck = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            RETURN p
            `,
            { projectId }
        )

        if (projectCheck.records.length === 0) {
            return createErrorResponse("Project not found", 404, { projectId })
        }

        // Build the Cypher query
        let cypher = `
            MATCH (p:Project {id: $projectId})
            OPTIONAL MATCH path = (p)-[r*1..${depth}]-(n)
            WITH p, relationships(path) as rels, nodes(path) as nodes
            UNWIND nodes as node
            WITH DISTINCT node
        `

        // Filter by entity types if provided
        if (entityTypes && entityTypes.length > 0) {
            const labelFilters = entityTypes
                .map((type) => `node:${type}`)
                .join(" OR ")
            cypher += `WHERE ${labelFilters}\n`
        }

        // Return nodes
        cypher += `
            WITH collect(DISTINCT {
                id: elementId(node),
                labels: labels(node),
                properties: properties(node)
            }) as nodes
        `

        // Get relationships
        cypher += `
            MATCH (n1)-[r]->(n2)
            WHERE elementId(n1) IN [node IN nodes | node.id]
            AND elementId(n2) IN [node IN nodes | node.id]
        `

        // Filter by relationship types if provided
        if (relationshipTypes && relationshipTypes.length > 0) {
            const relTypeFilter = relationshipTypes
                .map((type) => `type(r) = '${type}'`)
                .join(" OR ")
            cypher += `AND (${relTypeFilter})\n`
        }

        // Return relationships
        cypher += `
            WITH nodes, collect(DISTINCT {
                id: elementId(r),
                type: type(r),
                startNode: elementId(startNode(r)),
                endNode: elementId(endNode(r)),
                properties: properties(r)
            }) as relationships
            RETURN nodes, relationships
        `

        // Execute the query
        const result = await db.executeQuery(cypher, {
            projectId,
        })

        // Format the response to match the expected structure in the frontend
        const rawNodes = result.records[0]?.get("nodes") || []
        const rawRelationships = result.records[0]?.get("relationships") || []

        // Process nodes to match the frontend interface
        const nodes = rawNodes.map((node) => ({
            id: node.id,
            labels: node.labels,
            properties: node.properties,
        }))

        // Process relationships to match the frontend interface
        const relationships = rawRelationships.map((rel) => ({
            id: rel.id,
            type: rel.type,
            startNode: rel.startNode,
            endNode: rel.endNode,
            properties: rel.properties,
        }))

        // Build the response object - only include nodes and relationships in the main response
        // to match the frontend's expected interface
        const response = {
            nodes,
            relationships,
        }

        return new ClientResponse(JSON.stringify(response), {
            headers: { "Content-Type": "application/json" },
        })
    } catch (error) {
        return handleDatabaseError(error)
    }
}

// Clean up on exit
process.on("exit", async () => {
    try {
        await db.close()
    } catch (error) {
        console.error("Error closing database connection:", error)
    }
})

// Handle other exit signals
process.on("SIGINT", async () => {
    try {
        await db.close()
        process.exit(0)
    } catch (error) {
        console.error("Error closing database connection:", error)
        process.exit(1)
    }
})

process.on("SIGTERM", async () => {
    try {
        await db.close()
        process.exit(0)
    } catch (error) {
        console.error("Error closing database connection:", error)
        process.exit(1)
    }
})
