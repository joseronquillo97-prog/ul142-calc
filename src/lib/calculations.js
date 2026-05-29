// ----------------------------
// Helpers
// ----------------------------

export function parseFloat_(s) {
  if (s == null) return null
  s = String(s).trim().replace(/,/g, '')
  if (s === '' || s === '-' || s === '.' || s === '-.') return null

  // feet'inches"  →  4'6"  or  4'6
  let m = s.match(/^(\d+(?:\.\d+)?)'(\d+(?:\.\d+)?)"?$/)
  if (m) return parseFloat(m[1]) + parseFloat(m[2]) / 12

  // two numbers separated by space or dash  →  "4 6"  "4-6"  "4 ft 6 in"
  m = s.match(/^(\d+(?:\.\d+)?)\s*(?:ft\.?|feet|')?\s*[-\s]\s*(\d+(?:\.\d+)?)\s*(?:"|in\.?|inch(?:es?)?)?$/i)
  if (m) return parseFloat(m[1]) + parseFloat(m[2]) / 12

  // plain decimal / integer
  const v = Number(s)
  return isNaN(v) ? null : v
}

export function fmtInt(x) {
  if (x == null) return ''
  try {
    return Math.round(parseFloat(x)).toLocaleString('en-US')
  } catch {
    return ''
  }
}

export function fmtNum(x, decimals = 2) {
  if (x == null) return ''
  x = parseFloat(x)
  if (isNaN(x)) return ''
  if (Math.abs(x - Math.round(x)) < 1e-9) {
    return Math.round(x).toLocaleString('en-US')
  }
  return x.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function fmtThk(x) {
  if (x == null) return ''
  x = parseFloat(x)
  if (isNaN(x)) return ''
  return x.toFixed(3).replace(/\.?0+$/, '')
}

// Same as Python fmt_num(...).rstrip("0").rstrip(".")
function fmtVentSize(x) {
  if (x == null) return ''
  x = parseFloat(x)
  if (isNaN(x)) return ''
  if (Math.abs(x - Math.round(x)) < 1e-9) {
    return Math.round(x).toLocaleString('en-US')
  }
  return x
    .toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/\.?0+$/, '')
}

// Approximate VLOOKUP: last row where key <= x (table sorted ascending by key)
export function approxLookup(table, x) {
  if (x == null) return null
  x = parseFloat(x)
  let best = table[0][1]
  for (const [k, v] of table) {
    if (k <= x) best = v
    else break
  }
  return best
}

export function roundupToSixteenth(x) {
  if (x == null) return null
  return Math.ceil(16.0 * parseFloat(x)) / 16.0
}

function linearInterpolate(x, x1, y1, x2, y2) {
  if (x2 === x1) return y1
  const t = (x - x1) / (x2 - x1)
  return y1 + t * (y2 - y1)
}

export function wettedAreaFt2ish(diameterFt, heightFt, orientation) {
  if (diameterFt == null || heightFt == null) return null
  orientation = orientation.toUpperCase()
  if (!['VERTICAL', 'HORIZONTAL'].includes(orientation)) return null
  const r = diameterFt / 2.0
  let a
  if (orientation === 'VERTICAL') {
    a = Math.PI * r * r + 2.0 * Math.PI * r * heightFt
  } else {
    a = (Math.PI * r * r * 2.0 + 2.0 * Math.PI * r * heightFt) * 0.8
  }
  return Math.ceil(a)
}

export function capacityGallons(diameterFt, heightFt) {
  if (diameterFt == null || heightFt == null) return null
  return (diameterFt * diameterFt * Math.PI) / 4.0 * heightFt * 7.48
}

// ----------------------------
// Lookup Tables
// ----------------------------

export const CAPACITY_TO_NORMAL_VENT_SIZE = [
  [0, 1.25], [500, 1.5], [1000, 1.5], [1500, 1.5], [2499, 1.5],
  [2500, 1.5], [3000, 1.5], [3001, 2.0], [5000, 2.0], [10000, 2.0],
  [10001, 2.5], [20000, 2.5], [20001, 3.0], [30000, 3.0], [35000, 3.0],
  [35001, 4.0], [45000, 4.0], [50000, 6.0], [50001, 6.0], [60000, 6.0],
  [65000, 6.0], [70000, 6.0], [75000, 6.0],
]

// [wetted_area_ft2, venting_capacity_scfh, min_nom_pipe_size_in]
export const WETTED_TO_VENT_TABLE = [
  [20, 21100, 2.0], [30, 31600, 2.0], [40, 42100, 3.0], [50, 52700, 3.0],
  [60, 63200, 3.0], [70, 73700, 4.0], [80, 84200, 4.0], [90, 94800, 4.0],
  [100, 105000, 4.0], [120, 126000, 5.0], [140, 147000, 5.0], [160, 168000, 5.0],
  [180, 190000, 5.0], [200, 211000, 6.0], [250, 239000, 6.0], [300, 265000, 6.0],
  [350, 288000, 8.0], [400, 312000, 8.0], [500, 354000, 8.0], [600, 392000, 8.0],
  [700, 428000, 8.0], [800, 462000, 10.0], [900, 495000, 10.0], [1000, 527000, 10.0],
  [1200, 582000, 10.0], [1400, 599000, 10.0], [1600, 619000, 10.0], [1800, 639000, 10.0],
]

// [min_capacity_gal, shell_thk, bottom_thk, top_thk]
const OUTER_VERT_THK = [
  [0, 0.093, 0.093, 0.093],
  [1100, 0.093, 0.093, 0.093],
  [1101, 0.167, 0.240, 0.123],
]

// [min_capacity_gal, shell_thk, bottom_thk]
const INNER_VERT_THK = [
  [0, 0.093, 0.093],
  [1100, 0.093, 0.093],
  [1101, 0.123, 0.240],
]

// [min_capacity_gal, max_diam_in, min_steel_thk_in]
const OUTER_HORIZ = [
  [550, 48, 0.093],
  [551, 64, 0.123],
  [1101, 76, 0.167],
  [9000, 144, 0.240],
  [35001, 144, 0.365],
  [50001, 156, 0.365],
]

// [min_capacity_gal, max_diam_in, min_steel_thk_in]
const INNER_HORIZ = [
  [550, 48, 0.093],
  [551, 64, 0.093],
  [1101, 76, 0.123],
  [9000, 144, 0.167],
  [35001, 144, 0.240],
  [50001, 156, 0.240],
]

// ----------------------------
// Venting calculations
// ----------------------------

export function ventingCapacityFromWettedArea(wettedArea) {
  if (wettedArea == null) return null
  const x = parseFloat(wettedArea)
  const tbl = WETTED_TO_VENT_TABLE
  if (x <= tbl[0][0]) return tbl[0][1]
  if (x >= tbl[tbl.length - 1][0]) return tbl[tbl.length - 1][1]
  for (let i = 0; i < tbl.length - 1; i++) {
    const [ax, ay] = [tbl[i][0], tbl[i][1]]
    const [bx, by] = [tbl[i + 1][0], tbl[i + 1][1]]
    if (ax <= x && x <= bx) {
      return linearInterpolate(x, ax, ay, bx, by)
    }
  }
  return null
}

export function emergencyVentMinNomSizeFromVentingCapacity(ventScfh) {
  if (ventScfh == null) return null
  const capSize = WETTED_TO_VENT_TABLE.map(r => [r[1], r[2]])
  capSize.sort((a, b) => a[0] - b[0])
  return approxLookup(capSize, ventScfh)
}

// ----------------------------
// Thickness / max diameter
// ----------------------------

export function thicknessesAndMaxDia(capGal, orientation, tank) {
  orientation = orientation.toUpperCase()
  tank = tank.toUpperCase()
  const res = { shell: null, bottom: null, top: null, head: null, maxDiam: null }
  if (capGal == null) return res

  if (orientation === 'VERTICAL') {
    if (tank === 'OUTER') {
      res.shell = roundupToSixteenth(approxLookup(OUTER_VERT_THK.map(r => [r[0], r[1]]), capGal))
      res.bottom = roundupToSixteenth(approxLookup(OUTER_VERT_THK.map(r => [r[0], r[2]]), capGal))
      res.top = roundupToSixteenth(approxLookup(OUTER_VERT_THK.map(r => [r[0], r[3]]), capGal))
    } else {
      res.shell = roundupToSixteenth(approxLookup(INNER_VERT_THK.map(r => [r[0], r[1]]), capGal))
      res.bottom = roundupToSixteenth(approxLookup(INNER_VERT_THK.map(r => [r[0], r[2]]), capGal))
      res.top = null
    }
    res.head = null
    res.maxDiam = null
    return res
  }

  if (orientation === 'HORIZONTAL') {
    if (tank === 'OUTER') {
      // Corrected E17: outer shell uses INNER_HORIZ thickness table
      res.shell = roundupToSixteenth(approxLookup(INNER_HORIZ.map(r => [r[0], r[2]]), capGal))
      res.head = roundupToSixteenth(approxLookup(OUTER_HORIZ.map(r => [r[0], r[2]]), capGal))
      res.maxDiam = approxLookup(OUTER_HORIZ.map(r => [r[0], r[1]]), capGal)
    } else {
      res.shell = roundupToSixteenth(approxLookup(INNER_HORIZ.map(r => [r[0], r[2]]), capGal))
      res.head = roundupToSixteenth(approxLookup(INNER_HORIZ.map(r => [r[0], r[2]]), capGal))
      res.maxDiam = approxLookup(INNER_HORIZ.map(r => [r[0], r[1]]), capGal)
    }
    res.bottom = null
    res.top = null
    return res
  }

  return res
}

// ----------------------------
// Main compute entry point
// ----------------------------

const EMPTY_TANK = {
  capacity: '', wettedArea: '', ventCap: '', emSize: '', normVent: '',
  shell: '', bottom: '', top: '', head: '', maxDiam: '',
}

export function computeAll(orientation, innerDStr, innerLStr, outerDStr, outerLStr) {
  const empty = { status: 'Ready.', inner: { ...EMPTY_TANK }, outer: { ...EMPTY_TANK } }

  if (!['VERTICAL', 'HORIZONTAL'].includes(orientation)) {
    return { ...empty, status: 'Select orientation…' }
  }

  const dIn = parseFloat_(innerDStr)
  const lIn = parseFloat_(innerLStr)
  const dOut = parseFloat_(outerDStr)
  const lOut = parseFloat_(outerLStr)

  if (dIn == null || lIn == null || dOut == null || lOut == null) {
    return { ...empty, status: 'Enter all inputs for BOTH tanks…' }
  }
  if (dIn <= 0 || lIn <= 0 || dOut <= 0 || lOut <= 0) {
    return { ...empty, status: 'Inputs must be positive…' }
  }

  const isVert = orientation === 'VERTICAL'
  const isHorz = orientation === 'HORIZONTAL'

  // Inner core outputs
  const capInner = capacityGallons(dIn, lIn)
  const waInner = wettedAreaFt2ish(dIn, lIn, orientation)
  const ventInner = ventingCapacityFromWettedArea(waInner)
  const emSzInner = emergencyVentMinNomSizeFromVentingCapacity(ventInner)
  const normInner = approxLookup(CAPACITY_TO_NORMAL_VENT_SIZE, capInner)

  // Outer core outputs
  const capOuter = capacityGallons(dOut, lOut)
  const waOuter = wettedAreaFt2ish(dOut, lOut, orientation)
  const ventOuter = ventingCapacityFromWettedArea(waOuter)
  const emSzOuter = emergencyVentMinNomSizeFromVentingCapacity(ventOuter)
  const normOuter = approxLookup(CAPACITY_TO_NORMAL_VENT_SIZE, capOuter)

  // Thicknesses
  const tIn = thicknessesAndMaxDia(capInner, orientation, 'INNER')
  const tOut = thicknessesAndMaxDia(capOuter, orientation, 'OUTER')

  function naOrThk(val, isNA) { return isNA ? 'N/A' : fmtThk(val) }
  function naOrNum(val, isNA, dec) { return isNA ? 'N/A' : fmtNum(val, dec) }

  return {
    status: 'Calculated.',
    inner: {
      capacity: fmtInt(capInner),
      wettedArea: fmtInt(waInner),
      ventCap: fmtInt(ventInner),
      emSize: fmtVentSize(emSzInner),
      normVent: fmtVentSize(normInner),
      shell: naOrThk(tIn.shell, false),
      bottom: naOrThk(tIn.bottom, isHorz),
      top: naOrThk(tIn.top, true),           // inner top is always N/A (no column in either table)
      head: naOrThk(tIn.head, isVert),
      maxDiam: naOrNum(tIn.maxDiam, isVert, 0),
    },
    outer: {
      capacity: fmtInt(capOuter),
      wettedArea: fmtInt(waOuter),
      ventCap: fmtInt(ventOuter),
      emSize: fmtVentSize(emSzOuter),
      normVent: fmtVentSize(normOuter),
      shell: naOrThk(tOut.shell, false),
      bottom: naOrThk(tOut.bottom, isHorz),
      top: naOrThk(tOut.top, isHorz),        // outer vertical keeps top; horizontal = N/A
      head: naOrThk(tOut.head, isVert),
      maxDiam: naOrNum(tOut.maxDiam, isVert, 0),
    },
  }
}
