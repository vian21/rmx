import { RouterProvider, createBrowserRouter } from "react-router-dom"

import { ProjectsPage } from "./pages/Projects"
import { ProjectRequirementsPage } from "./pages/ProjectRequirements"
import { ProjectVisualizePage } from "./pages/ProjectVisualize"
import { ProjectTracePage } from "./pages/ProjectTrace"
import { ProjectTasksPage } from "./pages/ProjectTasks"
import { SettingsPage } from "./pages/Settings"
import { ErrorPage } from "./pages/Error"

import "./index.css"

// Create router with our routes
const router = createBrowserRouter([
    {
        path: "/",
        element: <ProjectsPage />,
        errorElement: <ErrorPage />,
    },
    {
        path: "/projects",
        element: <ProjectsPage />,
    },
    {
        path: "/projects/:id",
        element: <ProjectRequirementsPage />,
    },
    {
        path: "/projects/:id/requirements",
        element: <ProjectRequirementsPage />,
    },
    {
        path: "/projects/:id/visualize",
        element: <ProjectVisualizePage />,
    },
    {
        path: "/projects/:id/trace",
        element: <ProjectTracePage />,
    },
    {
        path: "/projects/:id/tasks",
        element: <ProjectTasksPage />,
    },
    {
        path: "/settings",
        element: <SettingsPage />,
    },
])

export function App() {
    return <RouterProvider router={router} />
}
