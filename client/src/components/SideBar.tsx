import { Link, useParams } from "react-router"

export function SideBar() {
    const { id } = useParams<{ id: string }>()
    const isViewingProject = !!id

    return (
        <aside className="bg-pale-purple dark:bg-gray-800 w-64 min-h-screen shadow-md p-4 print:hidden">
            <div className="flex flex-col space-y-6">
                <Link
                    to="/projects"
                    className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                        />
                    </svg>
                    Projects
                </Link>

                <Link
                    to="/settings"
                    className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                    </svg>
                    Settings
                </Link>

                {isViewingProject && (
                    <div className="pt-4 mt-4 border-t border-periwinkle dark:border-gray-700">
                        <h3 className="text-xs text-tropical-indigo dark:text-periwinkle uppercase font-bold mb-2">
                            Project Menu
                        </h3>

                        <Link
                            to={`/projects/${id}/requirements`}
                            className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                />
                            </svg>
                            Requirements
                        </Link>

                        <Link
                            to={`/projects/${id}/visualize`}
                            className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                                />
                            </svg>
                            Visualize
                        </Link>

                        <Link
                            to={`/projects/${id}/trace`}
                            className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 6h11M5 12h14M9 18h11M5 6l-2 2 2 2M5 18l-2-2 2-2"
                                />
                            </svg>
                            Trace
                        </Link>

                        <Link
                            to={`/projects/${id}/tasks`}
                            className="flex items-center p-2 rounded-lg text-medium-slate-blue dark:text-magnolia hover:bg-periwinkle dark:hover:bg-gray-700 transition-colors"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12l2 2 4-4"
                                />
                            </svg>
                            Tasks
                        </Link>
                    </div>
                )}
            </div>
        </aside>
    )
}
