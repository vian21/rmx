// Type definitions copied from ../global.d.ts
type ProjectStatus = "ACTIVE" | "ARCHIVED" | "COMPLETED"
type RequirementType = "FUNCTIONAL" | "NON_FUNCTIONAL" | "CONSTRAINT"
type RequirementPriority = "HIGH" | "MEDIUM" | "LOW"
type RequirementStatus = "DRAFT" | "APPROVED" | "IMPLEMENTED" | "VERIFIED"
type TaskStatus = "TODO" | "IN_PROGRESS" | "COMPLETED"
type UserRole = "ADMIN" | "MANAGER" | "CONTRIBUTOR"

interface Project {
    id: string
    name: string
    description: string
    createdAt: string
    updatedAt: string
    status: ProjectStatus
    owner: string
}

interface Requirement {
    id: string
    displayId: string
    title: string
    description: string
    type: RequirementType
    priority: RequirementPriority
    status: RequirementStatus
    createdAt: string
    updatedAt: string
    version: string
}

interface Task {
    id: string
    title: string
    description: string
    assignee: string
    estimatedEffort: number
    actualEffort: number
    status: TaskStatus
    dueDate: string
    createdAt: string
    updatedAt: string
}

interface User {
    id: string
    firstName: string
    lastName: string
    handle: string
    email: string
    role: UserRole
    createdAt: string
}

interface CoverageReport {
    projectId: string
    totalRequirements: number
    satisfiedRequirements: number
    coverage: number
    requirementDetails: Array<{
        id: string
        title: string
        tasks: number
    }>
}
