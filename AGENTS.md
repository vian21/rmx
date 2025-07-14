# Agent Instructions for RMX Repository

## Commands

- Full Stack: `bun run dev` - Run both backend and client with hot reload
- Full Stack: `bun run start` - Run both in production mode
- Backend Only: `bun run server:dev` - Run backend with hot reload
- Client Only: `bun run client:dev` - Run client with hot reload
- Client Build: `cd client && bun run build` - Build client for production
- Linting: `bun run lint` - Format all code with Prettier

## Code Style Guidelines

- **Formatting**: 4-space indentation, no semi-colons, double quotes, ES5 trailing commas
- **Imports**: Group imports (external libs first, then internal)
- **TypeScript**: Strict mode with proper typing for all variables and functions
- **Components**: Functional React components with hooks (useState, useContext for state)
- **Naming**: PascalCase for components, camelCase for variables/functions
- **Error Handling**: Try/catch blocks for async operations
- **File Structure**: Keep related functionality in the same directory
- **Comments**: Minimal, only when necessary for complex logic

## Architecture

- Backend: Bun runtime with TypeScript, Neo4j database (via neo4j-driver)
- Frontend: React 19 with TypeScript and TailwindCSS
