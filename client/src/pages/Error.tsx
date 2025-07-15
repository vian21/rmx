// Error page shown when routes don't match or other errors occur
export function ErrorPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-magnolia dark:bg-gray-900">
            <h1 className="text-3xl font-bold text-medium-slate-blue dark:text-periwinkle mb-4">
                Oops! Something went wrong
            </h1>
            <p className="text-gray-700 dark:text-gray-300 mb-8">
                The page you are looking for might have been removed or is
                temporarily unavailable.
            </p>
            <a
                href="/"
                className="px-6 py-2.5 bg-medium-slate-blue text-white rounded-md hover:bg-tropical-indigo transition-colors"
            >
                Go Home →
            </a>
        </div>
    )
}
