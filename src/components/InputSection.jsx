import { parseFloat_ } from '../lib/calculations'

function decimalFeetToDisplay(totalFeet) {
  const feet = Math.floor(totalFeet)
  const inches = Math.round((totalFeet - feet) * 12 * 10000) / 10000
  if (inches === 0) return `${feet}'`
  const inchStr = inches.toFixed(3).replace(/\.?0+$/, '')
  return `${feet}' ${inchStr}"`
}

function formatValue(raw) {
  const v = parseFloat_(raw)
  if (v == null) return raw
  return decimalFeetToDisplay(v)
}

function TextInput({ value, onChange, onBlur, placeholder }) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      onBlur={() => onBlur(value)}
      placeholder={placeholder}
      className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
    />
  )
}

export default function InputSection({
  orientation, setOrientation,
  innerD, setInnerD,
  innerL, setInnerL,
  outerD, setOuterD,
  outerL, setOuterL,
}) {
  function handleBlur(val, setter) {
    const formatted = formatValue(val)
    setter(formatted)
  }

  return (
    <div className="border border-gray-200 rounded-lg bg-white">
      <div className="px-4 py-2 border-b border-gray-200">
        <span className="text-sm font-semibold text-gray-700">Inputs</span>
      </div>
      <div className="p-4">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left font-normal text-gray-500 pb-2 w-40"></th>
              <th className="text-left font-bold text-gray-700 pb-2 pr-3">Inner Tank</th>
              <th className="text-left font-bold text-gray-700 pb-2">Outer Tank</th>
            </tr>
          </thead>
          <tbody className="space-y-2">
            <tr>
              <td className="text-gray-600 pr-4 py-1.5 whitespace-nowrap">Orientation</td>
              <td className="pr-3 py-1.5" colSpan={2}>
                <select
                  value={orientation}
                  onChange={e => setOrientation(e.target.value)}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                >
                  <option value="VERTICAL">VERTICAL</option>
                  <option value="HORIZONTAL">HORIZONTAL</option>
                </select>
              </td>
            </tr>
            <tr>
              <td className="text-gray-600 pr-4 py-1.5 whitespace-nowrap">Diameter (ft)</td>
              <td className="pr-3 py-1.5">
                <TextInput
                  value={innerD}
                  onChange={setInnerD}
                  onBlur={v => handleBlur(v, setInnerD)}
                  placeholder="e.g. 4' 6&quot; or 4.5"
                />
              </td>
              <td className="py-1.5">
                <TextInput
                  value={outerD}
                  onChange={setOuterD}
                  onBlur={v => handleBlur(v, setOuterD)}
                  placeholder="e.g. 4' 6&quot; or 4.5"
                />
              </td>
            </tr>
            <tr>
              <td className="text-gray-600 pr-4 py-1.5 whitespace-nowrap">Height / Length (ft)</td>
              <td className="pr-3 py-1.5">
                <TextInput
                  value={innerL}
                  onChange={setInnerL}
                  onBlur={v => handleBlur(v, setInnerL)}
                  placeholder="e.g. 8' or 8' 6&quot;"
                />
              </td>
              <td className="py-1.5">
                <TextInput
                  value={outerL}
                  onChange={setOuterL}
                  onBlur={v => handleBlur(v, setOuterL)}
                  placeholder="e.g. 9' or 9' 6&quot;"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
