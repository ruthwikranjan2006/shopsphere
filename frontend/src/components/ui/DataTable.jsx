import EmptyState from './EmptyState';

export default function DataTable({ columns = [], rows = [], keyField = 'id', emptyTitle, emptyDescription }) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle || 'No records found'} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#71717A] ${col.headerClassName || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {rows.map((row) => (
              <tr key={row[keyField]} className="transition-colors hover:bg-[#FAFAF9]">
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3.5 text-sm text-[#18181B] ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
