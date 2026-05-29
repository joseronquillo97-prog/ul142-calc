import { useState, useMemo, useRef } from 'react'
import InputSection from './components/InputSection'
import OutputsSection from './components/OutputsSection'
import ThicknessSection from './components/ThicknessSection'
import TankSketch from './components/TankSketch'
import { computeAll } from './lib/calculations'

export default function App() {
  const [orientation, setOrientation] = useState('VERTICAL')
  const [innerD, setInnerD] = useState('')
  const [innerL, setInnerL] = useState('')
  const [outerD, setOuterD] = useState('')
  const [outerL, setOuterL] = useState('')
  const [snapStatus, setSnapStatus] = useState('')
  const appRef = useRef(null)

  const results = useMemo(
    () => computeAll(orientation, innerD, innerL, outerD, outerL),
    [orientation, innerD, innerL, outerD, outerL]
  )

  function handleReset() {
    setOrientation('VERTICAL')
    setInnerD('')
    setInnerL('')
    setOuterD('')
    setOuterL('')
    setSnapStatus('')
  }

  async function handleSnapshot() {
    try {
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(appRef.current, { scale: 2, useCORS: true })
      const link = document.createElement('a')
      link.download = 'ul142-snapshot.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
      setSnapStatus('Snapshot saved.')
    } catch (e) {
      setSnapStatus('Snapshot failed: ' + e.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div ref={appRef} className="max-w-6xl mx-auto p-4 bg-gray-100">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">UL-142 Double Wall Tank Calculator</h1>
          <p className="text-sm text-gray-500 mt-0.5">Inner + Outer results update automatically as you type.</p>
        </div>

        <div className="flex flex-col xl:flex-row gap-5 items-start">
          {/* Left column */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <InputSection
              orientation={orientation} setOrientation={setOrientation}
              innerD={innerD} setInnerD={setInnerD}
              innerL={innerL} setInnerL={setInnerL}
              outerD={outerD} setOuterD={setOuterD}
              outerL={outerL} setOuterL={setOuterL}
            />
            <OutputsSection results={results} />
            <ThicknessSection results={results} />

            {/* Buttons + status */}
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleReset}
                className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={handleSnapshot}
                className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                Save Snapshot
              </button>
              <span className="text-sm text-gray-500">
                {snapStatus || results.status}
              </span>
            </div>
          </div>

          {/* Right column — sketch */}
          <div className="xl:w-96 w-full flex-shrink-0 flex flex-col gap-2">
            <h2 className="text-base font-semibold text-gray-800">Tank Sketch</h2>
            <TankSketch
              orientation={orientation}
              innerD={innerD} innerL={innerL}
              outerD={outerD} outerL={outerL}
            />
            <p className="text-xs text-gray-400">
              Simple 2D profile view (not to scale in wall thickness). Scaled to fit panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
