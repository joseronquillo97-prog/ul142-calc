function ReadOnlyCell({ value }) {
  return (
    <td className="py-1.5 pr-3">
      <input
        readOnly
        value={value}
        className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-sm font-mono text-gray-800 cursor-default select-all"
      />
    </td>
  )
}

const ROWS = [
  { label: 'Shell Thickness (in)',   innerKey: 'shell',    outerKey: 'shell'    },
  { label: 'Bottom Thickness (in)',  innerKey: 'bottom',   outerKey: 'bottom'   },
  { label: 'Top Thickness (in)',     innerKey: 'top',      outerKey: 'top'      },
  { label: 'Head Thickness (in)',    innerKey: 'head',     outerKey: 'head'     },
  { label: 'Max Diameter (in)',      innerKey: 'maxDiam',  outerKey: 'maxDiam'  },
]

export default function ThicknessSection({ results }) {
  const { inner, outer } = results

  return (
    <div className="border border-gray-200 rounded-lg bg-white">
      <div className="px-4 py-2 border-b border-gray-200">
        <span className="text-sm font-semibold text-gray-700">Thicknesses / Limits</span>
      </div>
      <div className="p-4">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left font-normal text-gray-500 pb-2 w-48"></th>
              <th className="text-left font-bold text-gray-700 pb-2 pr-3">Inner Tank</th>
              <th className="text-left font-bold text-gray-700 pb-2">Outer Tank</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ label, innerKey, outerKey }) => (
              <tr key={label}>
                <td className="text-gray-600 pr-4 py-1.5 whitespace-nowrap text-xs">{label}</td>
                <ReadOnlyCell value={inner[innerKey]} />
                <ReadOnlyCell value={outer[outerKey]} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
