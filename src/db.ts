import neo4j, { Driver, Session } from "neo4j-driver"
import type { QueryResult } from "neo4j-driver"

let driver: Driver

try {
    driver = neo4j.driver(
        process.env.NEO4J_URI || "neo4j://localhost:7687",
        neo4j.auth.basic(
            process.env.NEO4J_USER || "neo4j",
            process.env.NEO4J_PASSWORD || "neo4pass"
        )
    )
    console.log("[db] Neo4j connection initialized")
} catch (err) {
    console.error(`[db] Neo4j connection error: ${err}`)
    process.exit(1)
}

// Helper type for database error handling
type DatabaseError = Error & {
    code?: string
    message: string
}

const db = {
    // The Neo4j driver instance
    driver,

    // Execute a Cypher query with proper error handling
    async executeQuery(
        query: string,
        params?: Record<string, any>
    ): Promise<QueryResult> {
        let session: Session | null = null

        try {
            session = driver.session()
            return await session.run(query, params)
        } catch (error) {
            const dbError = error as DatabaseError
            console.error(`[db] Query error: ${dbError.message}`, {
                code: dbError.code,
                query,
                params,
            })
            throw dbError
        } finally {
            if (session) {
                await session.close()
            }
        }
    },

    // Close the database connection
    async close(): Promise<void> {
        try {
            await driver.close()
            console.log("[db] Connection closed")
        } catch (error) {
            console.error(`[db] Error closing connection: ${error}`)
        }
    },
}

export default db
