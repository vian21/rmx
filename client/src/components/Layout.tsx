import { NavBar } from "./NavBar"
import { SideBar } from "./SideBar"

interface LayoutProps {
    children: React.ReactNode
    showSidebar?: boolean
}

export function Layout({ children, showSidebar = true }: LayoutProps) {
    return (
        <div className="flex flex-col min-h-screen bg-magnolia dark:bg-gray-900">
            <NavBar />
            <div className="flex flex-1 print:block print:w-full">
                {showSidebar && <SideBar />}
                <main className="flex-1 p-6 print:w-full print:p-0 print:m-0">
                    {children}
                </main>
            </div>
        </div>
    )
}
