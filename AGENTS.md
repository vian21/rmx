# Agent Instructions for RMX Repository

## Commands

- Backend: `bun run dev` - Run backend with auto-reload
- Backend: `bun run start` - Run backend in production mode
- Client: `cd client && bun run dev` - Run client with hot reload
- Client: `cd client && bun run build` - Build client
- Linting: `bun run lint` - Format code with Prettier

## Code Style Guidelines

- **Formatting**: 4-space indentation, no semi-colons, double quotes, ES5 trailing commas
- **Imports**: Group imports by source (external libs first, then internal)
- **TypeScript**: Use strict mode, proper typing for all variables and functions
- **Components**: Use functional React components with hooks
- **Naming**: PascalCase for components, camelCase for variables/functions
- **Error Handling**: Use try/catch blocks for async operations
- **State Management**: Use React hooks (useState, useContext) for state
- **File Structure**: Keep related functionality in the same directory
- **Comments**: Minimal, only when necessary to explain complex logic

## Architecture

- Backend: Bun runtime with TypeScript
- Frontend: React 19 with TypeScript and TailwindCSS
- Database: Neo4j (via neo4j-driver)
