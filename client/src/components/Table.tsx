interface Column<T> {
    header: string
    accessor: (item: T) => React.ReactNode
    width?: string
}

interface TableProps<T> {
    columns: Column<T>[]
    data: T[]
    keyExtractor: (item: T) => string | number
}

export function Table<T>({ columns, data, keyExtractor }: TableProps<T>) {
    return (
        <div className="overflow-x-auto rounded-lg shadow print:overflow-visible print:shadow-none">
            <table className="min-w-full divide-y divide-periwinkle dark:divide-gray-700 print:w-full print:table-fixed print:border print:border-gray-300">
                <thead className="bg-pale-purple dark:bg-gray-800">
                    <tr>
                        {columns.map((column, index) => (
                            <th
                                key={index}
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-medium-slate-blue dark:text-periwinkle uppercase tracking-wider print:border print:border-gray-300"
                                style={
                                    column.width
                                        ? {
                                              width: column.width,
                                              minWidth: column.width,
                                          }
                                        : undefined
                                }
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-magnolia dark:bg-gray-900 divide-y divide-pale-purple dark:divide-gray-800">
                    {data.map((item) => (
                        <tr
                            key={keyExtractor(item)}
                            className="hover:bg-periwinkle/10 dark:hover:bg-gray-800/50"
                        >
                            {columns.map((column, index) => (
                                <td
                                    key={index}
                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 print:whitespace-normal print:border print:border-gray-300"
                                >
                                    {column.accessor(item)}
                                </td>
                            ))}
                        </tr>
                    ))}
                    {data.length === 0 && (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400 print:border print:border-gray-300"
                            >
                                No data available
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}
