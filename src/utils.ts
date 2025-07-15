export class ClientResponse extends Response {
    constructor(body: BodyInit, init?: ResponseInit) {
        super(body, init)
        this.headers.set("Access-Control-Allow-Origin", "*")
        this.headers.set("Access-Control-Allow-Methods", "OPTIONS, GET, POST")
        this.headers.set(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization"
        )
    }
}

// Helper function to create consistent error responses
export function createErrorResponse(
    message: string,
    status: number = 500,
    details?: unknown
): Response {
    const errorBody = {
        error: message,
        status,
        ...(details ? { details } : {}),
    }

    console.error(`[ERROR ${status}] ${message}`, details || "")

    return new ClientResponse(JSON.stringify(errorBody), {
        status,
        headers: { "Content-Type": "application/json" },
    })
}

// Handle Neo4j specific errors
export function handleDatabaseError(error: any): Response {
    // Check if it's a Neo4j error by looking for common properties
    const isNeo4jError =
        error.code ||
        (error.message && error.message.includes("Neo4j")) ||
        error.name === "Neo4jError"

    if (isNeo4jError) {
        // Handle specific Neo4j error codes
        switch (error.code) {
            case "Neo.ClientError.Schema.ConstraintValidationFailed":
                return createErrorResponse(
                    "Database constraint violation",
                    400,
                    { code: error.code }
                )
            case "Neo.ClientError.Statement.SyntaxError":
                return createErrorResponse("Database query syntax error", 500, {
                    code: error.code,
                })
            case "Neo.ClientError.Security.Unauthorized":
                return createErrorResponse(
                    "Database authorization error",
                    403,
                    { code: error.code }
                )
            case "Neo.ClientError.Security.AuthenticationFailed":
                return createErrorResponse(
                    "Database authentication failed",
                    500,
                    { code: error.code }
                )
            case "Neo.ClientError.Statement.ParameterMissing":
                return createErrorResponse("Missing query parameter", 400, {
                    code: error.code,
                })
            default:
                if (error.code && error.code.includes("Neo.TransientError")) {
                    return createErrorResponse(
                        "Temporary database error, please try again",
                        503,
                        { code: error.code }
                    )
                }

                return createErrorResponse("Database error", 500, {
                    code: error.code,
                })
        }
    }

    // Generic error handling for non-Neo4j errors
    return createErrorResponse("Internal server error", 500, { error })
}
