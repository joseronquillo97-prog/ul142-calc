import { useRef, useEffect, useCallback } from 'react'
import { parseFloat_ } from '../lib/calculations'

function fmtN(x, dec) {
  if (x == null) return ''
  x = parseFloat(x)
  if (isNaN(x)) return ''
  if (Math.abs(x - Math.round(x)) < 1e-9) return Math.round(x).toLocaleString('en-US')
  return x.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}

export default function TankSketch({ orientation, innerD, innerL, outerD, outerL }) {
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Sync pixel dimensions to CSS dimensions
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width || canvas.offsetWidth
    canvas.height = rect.height || canvas.offsetHeight

    const w = canvas.width
    const h = canvas.height
    if (w < 10 || h < 10) return

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, w, h)

    const orient = (orientation || '').toUpperCase()
    const dIn = parseFloat_(innerD)
    const lIn = parseFloat_(innerL)
    const dOut = parseFloat_(outerD)
    const lOut = parseFloat_(outerL)

    const hasData =
      ['VERTICAL', 'HORIZONTAL'].includes(orient) &&
      dIn != null && lIn != null && dOut != null && lOut != null &&
      Math.min(dIn, lIn, dOut, lOut) > 0

    if (!hasData) {
      ctx.fillStyle = '#9ca3af'
      ctx.font = '13px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Enter dimensions to see sketch', w / 2, h / 2)
      return
    }

    const pad = 18
    const titleH = 20

    const overallW = orient === 'VERTICAL' ? Math.max(dOut, dIn) : Math.max(lOut, lIn)
    const overallH = orient === 'VERTICAL' ? Math.max(lOut, lIn) : Math.max(dOut, dIn)

    const availW = Math.max(1, w - 2 * pad - 90) // reserve right margin for dim label
    const availH = Math.max(1, h - 2 * pad - titleH - 30) // reserve bottom for inner label

    const sx = availW / overallW
    const sy = availH / overallH
    const s = Math.min(sx, sy)

    const drawW = overallW * s
    const drawH = overallH * s
    const x0 = pad + (availW - drawW) / 2
    const y0 = pad + titleH + (availH - drawH) / 2

    function rectFor(dFt, lFt) {
      const rw = (orient === 'VERTICAL' ? dFt : lFt) * s
      const rh = (orient === 'VERTICAL' ? lFt : dFt) * s
      const rx0 = x0 + (drawW - rw) / 2
      const ry0 = y0 + (drawH - rh) / 2
      return [rx0, ry0, rx0 + rw, ry0 + rh]
    }

    const outer = rectFor(dOut, lOut)
    const inner = rectFor(dIn, lIn)

    // Title
    ctx.fillStyle = '#374151'
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(`${orient.charAt(0) + orient.slice(1).toLowerCase()} view`, pad, pad)

    // Draw outer rectangle
    ctx.strokeStyle = '#1f2937'
    ctx.lineWidth = 2
    ctx.strokeRect(outer[0], outer[1], outer[2] - outer[0], outer[3] - outer[1])

    // Draw inner rectangle
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 2
    ctx.strokeRect(inner[0], inner[1], inner[2] - inner[0], inner[3] - inner[1])

    // Labels
    ctx.font = '11px sans-serif'
    ctx.textBaseline = 'top'

    ctx.fillStyle = '#1f2937'
    ctx.textAlign = 'left'
    ctx.fillText('Outer', outer[0] + 5, outer[1] + 4)

    ctx.fillStyle = '#3b82f6'
    ctx.fillText('Inner', inner[0] + 5, inner[1] + 4)

    const dimGap = 8

    // Horizontal dim line below outer
    const yDim = outer[3] + dimGap
    ctx.beginPath()
    ctx.moveTo(outer[0], yDim)
    ctx.lineTo(outer[2], yDim)
    ctx.moveTo(outer[0], yDim - 3)
    ctx.lineTo(outer[0], yDim + 3)
    ctx.moveTo(outer[2], yDim - 3)
    ctx.lineTo(outer[2], yDim + 3)
    ctx.strokeStyle = '#6b7280'
    ctx.lineWidth = 1
    ctx.stroke()

    const hLabel = orient === 'VERTICAL'
      ? `D = ${fmtN(dOut, 3)} ft`
      : `L = ${fmtN(lOut, 3)} ft`
    ctx.fillStyle = '#6b7280'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(hLabel, (outer[0] + outer[2]) / 2, yDim + 4)

    // Vertical dim line right of outer
    const xDim = outer[2] + dimGap
    ctx.beginPath()
    ctx.moveTo(xDim, outer[1])
    ctx.lineTo(xDim, outer[3])
    ctx.moveTo(xDim - 3, outer[1])
    ctx.lineTo(xDim + 3, outer[1])
    ctx.moveTo(xDim - 3, outer[3])
    ctx.lineTo(xDim + 3, outer[3])
    ctx.strokeStyle = '#6b7280'
    ctx.lineWidth = 1
    ctx.stroke()

    const vLabel = orient === 'VERTICAL'
      ? `H = ${fmtN(lOut, 3)} ft`
      : `D = ${fmtN(dOut, 3)} ft`
    ctx.save()
    ctx.translate(xDim + 12, (outer[1] + outer[3]) / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillStyle = '#6b7280'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(vLabel, 0, 0)
    ctx.restore()

    // Inner dims at bottom
    ctx.fillStyle = '#9ca3af'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'
    ctx.fillText(
      `Inner: D=${fmtN(dIn, 3)} ft, L=${fmtN(lIn, 3)} ft`,
      pad, h - pad / 2
    )
  }, [orientation, innerD, innerL, outerD, outerL])

  // Redraw when inputs change
  useEffect(() => {
    draw()
  }, [draw])

  // Redraw on resize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(() => draw())
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [draw])

  return (
    <canvas
      ref={canvasRef}
      className="w-full border border-gray-300 rounded bg-white"
      style={{ height: '360px', display: 'block' }}
    />
  )
}
