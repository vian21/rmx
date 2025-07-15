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
        // Basic API info endpoint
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
        /* "/api/projects/:id/requirements": {
            GET: (req) => getProjectTasks(req.params.id),
        }, */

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
                owner: $owner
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
            MATCH (p:Project {id: $projectId})-[:HAS_REQUIREMENT]->(r:Requirement)
            RETURN r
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
        }

        if (!data.title || !data.projectId) {
            return createErrorResponse(
                "Requirement title and projectId are required",
                400,
                data
            )
        }

        const timestamp = new Date().toISOString()
        const requirementId = crypto.randomUUID()

        // First, check if the project exists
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

        // Create the requirement and link it to the project
        const result = await db.executeQuery(
            `
            MATCH (p:Project {id: $projectId})
            CREATE (r:Requirement {
                id: $id,
                title: $title,
                description: $description,
                type: $type,
                priority: $priority,
                status: $status,
                createdAt: $createdAt,
                updatedAt: $updatedAt,
                version: $version,
            })
            CREATE (p)-[:HAS_REQUIREMENT]->(r)
            RETURN r
        `,
            {
                projectId: data.projectId,
                id: requirementId,
                title: data.title,
                description: data.description || "",
                type: data.type || "FUNCTIONAL",
                priority: data.priority || "MEDIUM",
                status: data.status || "DRAFT",
                createdAt: timestamp,
                updatedAt: timestamp,
                version: "1.0",
            }
        )

        const requirement = result.records[0]?.get("r")
            ?.properties as Requirement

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

// Task handlers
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

        // Create the task and link it to the requirement
        const result = await db.executeQuery(
            `
            MATCH (r:Requirement {id: $requirementId})
            CREATE (t:Task {
                id: $id,
                title: $title,
                description: $description,
                assignee: $assignee,
                estimatedEffort: $estimatedEffort,
                actualEffort: $actualEffort,
                status: $status,
                dueDate: $dueDate,
                createdAt: $createdAt,
                updatedAt: $updatedAt
            })
            CREATE (t)-[:SATISFIES]->(r)
            RETURN t
        `,
            {
                requirementId: data.requirementId,
                id: taskId,
                title: data.title,
                description: data.description || "",
                assignee: data.assignee || "",
                estimatedEffort: data.estimatedEffort || 0,
                actualEffort: data.actualEffort || 0,
                status: data.status || "TODO",
                dueDate: data.dueDate || "",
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
