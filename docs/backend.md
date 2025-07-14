# Backend

The backend provides an API to interact with the Neo4j graph database, managing requirements and their relationships. It enables traceability and coverage analysis for requirements engineering.

## Core Functionality

- Create and manage projects
- Build hierarchical requirement structures
- Link tasks to requirements
- Calculate completeness and coverage
- Track changes and versioning
- Generate reports and visualizations

## Entities

### Project

- `id`: Unique identifier
- `name`: Project name
- `description`: Project description
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `status`: Current project status (ACTIVE, ARCHIVED, COMPLETED)
- `owner`: User who created the project

### Requirement

- `id`: Unique identifier
- `title`: Short requirement title
- `description`: Detailed requirement description
- `type`: Type of requirement (FUNCTIONAL, NON_FUNCTIONAL, CONSTRAINT, etc.)
- `priority`: Importance level (HIGH, MEDIUM, LOW)
- `status`: Current status (DRAFT, APPROVED, IMPLEMENTED, VERIFIED)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `version`: Version number

### Task

- `id`: Unique identifier
- `title`: Task name
- `description`: Task details
- `assignee`: Person responsible
- `estimatedEffort`: Estimated work required
- `actualEffort`: Actual effort spent
- `status`: Current status (TODO, IN_PROGRESS, COMPLETED)
- `dueDate`: Completion deadline
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### User

- `id`: Unique identifier
- `firstName`
- `lastName`
- `handle`: short name
- `email`: Contact email
- `role`: System role (ADMIN, MANAGER, CONTRIBUTOR)
- `createdAt`: Account creation date

### Comment (relationship)

- `content`: Comment text
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Relationships

- `HAS_REQUIREMENT`: (Project → Requirement)
- `HAS_SUB_REQUIREMENT`: (Requirement → Requirement) Parent requirement contains child requirements
- `DEPENDS_ON`: (Requirement → Requirement | Task → Task)
- `SATISFIES`: (Task → Requirement) Task implementation satisfies requirement
- `CREATED`: (User → Requirement) User creates requirement
- `OWNS`: (User → Project) User owns project
- `ASSIGNED_TO`: (Task → User) User is assigned to task
- `COMMENTED`: (User → Enity) User writes a comment on an entity. Comment content is a property of the relationship + date

## User Questions

### Project Management

- What is the overall completion status of my project?
- Which requirements are blocking progress?
- How have requirements changed since baseline?
- Which requirements have no tasks associated with them?
- What's the critical path for completing high-priority requirements?

### Requirement Analysis

- Which requirements have the most dependencies?
- What are the conflicting requirements in the system?
- What's the impact of changing a specific requirement?
- Which requirements are similar or potentially duplicates?
- How complete is the requirements coverage for each system module?

### Task Management

- Which tasks satisfy a given requirement?
- What requirements are still unsatisfied by any task?
- Who is responsible for implementing each requirement?
- What's the estimated vs. actual effort for requirements implementation?
- Which tasks are behind schedule?

### Traceability

- What is the complete lineage of a given requirement?
- How do high-level requirements map to detailed specifications?
- Which requirements are orphaned (no parent or child)?
- What requirements were derived from stakeholder X's input?
- How do requirements trace to verification tests?

## API

| Endpoint                         | Method | Input           | Output         | Description                       |
| -------------------------------- | ------ | --------------- | -------------- | --------------------------------- |
| `/api/projects`                  | GET    | -               | Project[]      | List all projects                 |
| `/api/projects`                  | POST   | ProjectData     | Project        | Create new project                |
| `/api/projects/:id`              | GET    | -               | Project        | Get project details               |
| `/api/projects/:id/requirements` | GET    | -               | Requirement[]  | List requirements for project     |
| `/api/requirements`              | POST   | RequirementData | Requirement    | Create new requirement            |
| `/api/requirements/:id`          | GET    | -               | Requirement    | Get requirement details           |
| `/api/requirements/:id`          | POST   | RequirementData | Requirement    | update requirement details        |
| `/api/requirements/:id/tasks`    | GET    | -               | Task[]         | List tasks satisfying requirement |
| `/api/requirements/:id/children` | GET    | -               | Requirement[]  | List child requirements           |
| `/api/requirements/:id/related`  | GET    | -               | Requirement[]  | List related requirements         |
| `/api/tasks`                     | POST   | TaskData        | Task           | Create new task                   |
| `/api/tasks/:id`                 | PUT    | TaskData        | Task           | Update task status                |
| `/api/coverage/:projectId`       | GET    | -               | CoverageReport | Get requirements coverage         |
