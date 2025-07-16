import { useState } from "react"
import { Layout, Button, Input } from "../components"

export function SettingsPage() {
    const [apiUrl, setApiUrl] = useState(process.env.PUBLIC_API || "")
    const [saved, setSaved] = useState(false)

    const handleSaveSettings = () => {
        // In a real app, this would save to localStorage or cookies
        localStorage.setItem("api_url", apiUrl)
        setSaved(true)

        // Reset the saved message after 3 seconds
        setTimeout(() => {
            setSaved(false)
        }, 3000)
    }

    return (
        <Layout>
            <div>
                <h1 className="text-2xl font-bold mb-6 text-medium-slate-blue dark:text-periwinkle">
                    Settings
                </h1>

                <div className="max-w-lg">
                    <div className="bg-magnolia dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4 text-medium-slate-blue dark:text-periwinkle">
                            API Configuration
                        </h2>

                        <Input
                            label="API URL"
                            value={apiUrl}
                            onChange={(e) => setApiUrl(e.target.value)}
                            placeholder="http://localhost:300/api"
                            fullWidth
                        />

                        <div className="mt-4">
                            <Button onClick={handleSaveSettings}>
                                Save Settings
                            </Button>

                            {saved && (
                                <span className="ml-4 text-green-600 dark:text-green-400">
                                    Settings saved successfully!
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="bg-magnolia dark:bg-gray-800 shadow-md rounded-lg p-6 mt-6">
                        <h2 className="text-xl font-semibold mb-4 text-medium-slate-blue dark:text-periwinkle">
                            Theme Preferences
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            You can toggle between light and dark mode using the
                            button in the navigation bar.
                        </p>
                    </div>

                    <div className="bg-magnolia dark:bg-gray-800 shadow-md rounded-lg p-6 mt-6">
                        <h2 className="text-xl font-semibold mb-4 text-medium-slate-blue dark:text-periwinkle">
                            About
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300">
                            RMX - Requirements Management eXperience
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 mt-2">
                            Version 1.0.0
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    )
}
