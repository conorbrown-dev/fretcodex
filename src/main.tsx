import { useId, useMemo, useState } from 'react'
import ReactDOM from 'react-dom/client'
import './style.css'

type Note = (typeof chromatic)[number]
type ModeId = keyof typeof modes
type DisplayMode = 'notes' | 'degrees'
type WoodId = keyof typeof woods
type LayoutMode = 'all' | 'threeNps'

const chromatic = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

const modes = {
  // ===== DIATONIC (MAJOR MODES) =====
  ionian: { label: 'Ionian (Major)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  dorian: { label: 'Dorian', intervals: [0, 2, 3, 5, 7, 9, 10] },
  phrygian: { label: 'Phrygian', intervals: [0, 1, 3, 5, 7, 8, 10] },
  lydian: { label: 'Lydian', intervals: [0, 2, 4, 6, 7, 9, 11] },
  mixolydian: { label: 'Mixolydian', intervals: [0, 2, 4, 5, 7, 9, 10] },
  aeolian: { label: 'Aeolian (Natural Minor)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  locrian: { label: 'Locrian', intervals: [0, 1, 3, 5, 6, 8, 10] },

  // ===== HARMONIC MINOR MODES =====
  harmonicMinor: { label: 'Harmonic Minor', intervals: [0, 2, 3, 5, 7, 8, 11] },
  locrianSharp6: { label: 'Locrian #6', intervals: [0, 1, 3, 5, 6, 9, 10] },
  ionianSharp5: { label: 'Ionian #5 (Augmented Major)', intervals: [0, 2, 4, 5, 8, 9, 11] },
  dorianSharp4: { label: 'Dorian #4', intervals: [0, 2, 3, 6, 7, 9, 10] },
  phrygianDominant: { label: 'Phrygian Dominant', intervals: [0, 1, 4, 5, 7, 8, 10] },
  lydianSharp2: { label: 'Lydian #2', intervals: [0, 3, 4, 6, 7, 9, 11] },
  superLocrianDoubleFlat7: { label: 'Super Locrian bb7', intervals: [0, 1, 3, 4, 6, 8, 9] },

  // ===== MELODIC MINOR MODES =====
  melodicMinor: { label: 'Melodic Minor', intervals: [0, 2, 3, 5, 7, 9, 11] },
  dorianFlat2: { label: 'Dorian b2', intervals: [0, 1, 3, 5, 7, 9, 10] },
  lydianAug: { label: 'Lydian Augmented', intervals: [0, 2, 4, 6, 8, 9, 11] },
  lydianDom: { label: 'Lydian Dominant', intervals: [0, 2, 4, 6, 7, 9, 10] },
  aeolianDom: { label: 'Mixolydian b6 (Aeolian Dominant)', intervals: [0, 2, 4, 5, 7, 8, 10] },
  halfDiminished: { label: 'Locrian ♮2 (Half Diminished)', intervals: [0, 2, 3, 5, 6, 8, 10] },
  superLocrian: { label: 'Super Locrian (Altered)', intervals: [0, 1, 3, 4, 6, 8, 10] },

  // ===== HUNGARIAN / GYPSY =====
  hungarianMinor: { label: 'Hungarian Minor', intervals: [0, 2, 3, 6, 7, 8, 11] },
  hungarianMajor: { label: 'Hungarian Major', intervals: [0, 3, 4, 6, 7, 9, 10] },

  // ===== SYMMETRICAL SCALES =====
  wholeTone: { label: 'Whole Tone', intervals: [0, 2, 4, 6, 8, 10] },
  diminishedWholeHalf: { label: 'Diminished (Whole–Half)', intervals: [0, 2, 3, 5, 6, 8, 9, 11] },
  diminishedHalfWhole: { label: 'Diminished (Half–Whole)', intervals: [0, 1, 3, 4, 6, 7, 9, 10] },

  // ===== EXOTIC / WORLD =====
  oriental: { label: 'Oriental', intervals: [0, 1, 4, 5, 6, 9, 10] },
  doubleHarmonic: { label: 'Double Harmonic (Byzantine)', intervals: [0, 1, 4, 5, 7, 8, 11] },
  persian: { label: 'Persian', intervals: [0, 1, 4, 5, 6, 8, 11] },
  enigmatic: { label: 'Enigmatic', intervals: [0, 1, 4, 6, 8, 10, 11] },

  // ===== PENTATONICS =====
  pentatonicMajor: { label: 'Pentatonic (Major)', intervals: [0, 2, 4, 7, 9] },
  pentatonicMinor: { label: 'Pentatonic (Minor)', intervals: [0, 3, 5, 7, 10] },
  egyptian: { label: 'Egyptian', intervals: [0, 2, 5, 7, 10] },
  ritsusen: { label: 'Ritsusen (Japanese)', intervals: [0, 2, 5, 7, 9] },
  manGong: { label: 'Man Gong (慢宮調)', intervals: [0, 1, 5, 7, 10] },

  // ===== BLUES / JAZZ =====
  blues: { label: 'Blues', intervals: [0, 3, 5, 6, 7, 10] },
  bebopDominant: { label: 'Bebop Dominant', intervals: [0, 2, 4, 5, 7, 9, 10, 11] },
  bebopMajor: { label: 'Bebop Major', intervals: [0, 2, 4, 5, 7, 8, 9, 11] },

} as const


const tunings: { id: string; label: string; strings: Note[] }[] = [
  { id: '6-standard', label: '6-string E standard', strings: ['E', 'B', 'G', 'D', 'A', 'E'] },
  { id: '6-dropd', label: '6-string Drop D', strings: ['E', 'B', 'G', 'D', 'A', 'D'] },
  { id: '7-standard', label: '7-string B standard', strings: ['E', 'B', 'G', 'D', 'A', 'E', 'B'] },
  { id: '8-standard', label: '8-string F# standard', strings: ['E', 'B', 'G', 'D', 'A', 'E', 'B', 'F#'] },
]

const woods = {
  ebony: {
    board: 'rgba(5, 7, 12, 0.98)',
    border: 'rgba(94, 109, 128, 0.35)',
    fret: 'rgba(223, 227, 235, 0.35)',
    nut: 'rgba(0, 0, 0, 0.9)',
    string: 'rgba(226,232,240,0.75)',
    inlay: 'rgba(236,239,244,0.72)',
    grain: 'rgba(255, 255, 255, 0.04)',
  },
  maple: {
    board: 'rgba(223, 157, 14, 0.92)',
    border: 'rgba(71, 55, 34, 0.35)',
    fret: 'rgba(40, 34, 27, 0.55)',
    nut: 'rgba(0, 0, 0, 0.72)',
    string: 'rgba(62, 50, 36, 0.82)',
    inlay: 'rgba(38, 30, 22, 0.6)',
    grain: 'rgba(114, 84, 44, 0.12)',
  },
  rosewood: {
    board: 'rgba(14, 7, 3, 0.9)',
    border: 'rgba(248, 250, 252, 0.18)',
    fret: 'rgba(226,232,240,0.4)',
    nut: 'rgba(0, 0, 0, 0.85)',
    string: 'rgba(226,232,240,0.75)',
    inlay: 'rgba(226,232,240,0.7)',
    grain: 'rgba(170, 85, 15, 0.1)',
  },
} satisfies Record<string, { board: string; border: string; fret: string; nut: string; string: string; inlay: string; grain: string }>

const fretCount = 24 // spaces shown (0-23); lines are fretCount + 1
const boardWidth = 1320
const padding = 40

const noteIndex = (note: Note) => chromatic.indexOf(note)

const buildScale = (root: Note, mode: ModeId) => {
  const intervals = modes[mode].intervals
  const startIndex = noteIndex(root)
  const scaleNotes = intervals.map((step) => chromatic[(startIndex + step) % chromatic.length])
  return new Set<Note>(scaleNotes)
}

const noteFromOpen = (openNote: Note, fret: number): Note =>
  chromatic[(noteIndex(openNote) + fret) % chromatic.length] as Note

const degreeFor = (note: Note, root: Note, mode: ModeId) => {
  const dist = (noteIndex(note) - noteIndex(root) + 12) % 12
  const idx = modes[mode].intervals.findIndex((v) => v === dist)
  return idx >= 0 ? String(idx + 1) : ''
}

type FretboardProps = {
  root: Note
  mode: ModeId
  strings: Note[]
  wood: WoodId
  display: DisplayMode
  layout: LayoutMode
}

const Fretboard = ({ root, mode, strings, wood, display, layout }: FretboardProps) => {
  const grainId = useId()
  const clipId = useId()
  const scale = useMemo(() => buildScale(root, mode), [root, mode])
  const palette = woods[wood]

  const usableWidth = boardWidth - padding * 2
  const fretSpacing = usableWidth / fretCount
  const stringSpacing = 46
  const boardHeight = padding * 2 + stringSpacing * (strings.length - 1)
  const yForString = (index: number) => padding + index * stringSpacing
  const xForFretLine = (fret: number) => padding + fret * fretSpacing
  const xForNote = (fret: number) => xForFretLine(fret) + fretSpacing / 2
  const xForOpenNote = xForFretLine(0) - fretSpacing * 0.5

  const boardRect = {
    x: padding - fretSpacing * 0.6,
    y: padding - stringSpacing * 0.7,
    width: usableWidth + fretSpacing * 1.2,
    height: boardHeight - padding * 2 + stringSpacing * 1.4,
  }

  const fretNumbersTop = Array.from({ length: fretCount }, (_, idx) => {
    const fretNumber = idx + 1
    return (
      <text
        key={fretNumber}
        x={xForNote(idx)}
        y={padding - 16}
        textAnchor="middle"
        fill="rgba(255,255,255,0.92)"
        fontSize={20}
        fontWeight={600}
      >
        {fretNumber}
      </text>
    )
  })

  const fretNumbersBottom = Array.from({ length: fretCount }, (_, idx) => {
    const fretNumber = idx + 1
    return (
      <text
        key={`b-${fretNumber}`}
        x={xForNote(idx)}
        y={boardHeight - padding + 32}
        textAnchor="middle"
        fill="rgba(255,255,255,0.92)"
        fontSize={20}
        fontWeight={600}
      >
        {fretNumber}
      </text>
    )
  })

  const frets = Array.from({ length: fretCount + 1 }, (_, idx) => {
    const isNut = idx === 0
    return (
      <line
        key={idx}
        x1={xForFretLine(idx)}
        x2={xForFretLine(idx)}
        y1={padding}
        y2={boardHeight - padding}
        stroke={isNut ? palette.nut : palette.fret}
        strokeWidth={isNut ? 5 : 2.2}
      />
    )
  })

  const stringLines = strings.map((_note, idx) => (
    <line
      key={idx}
      x1={padding}
      x2={boardWidth - padding}
      y1={yForString(idx)}
      y2={yForString(idx)}
      stroke={palette.string}
      strokeWidth={2}
    />
  ))

  const inlayFrets = [3, 5, 7, 9, 12, 15, 17, 19, 21]
  const centerY = padding + (boardHeight - padding * 2) / 2
  const inlays = inlayFrets.map((fret) => {
    const x = xForNote(fret - 1)
    const isDouble = fret === 12 || fret === 24
    return isDouble ? (
      <g key={fret}>
        <circle cx={x} cy={centerY - 18} r={5} fill={palette.inlay} />
        <circle cx={x} cy={centerY + 18} r={5} fill={palette.inlay} />
      </g>
    ) : (
      <circle key={fret} cx={x} cy={centerY} r={6} fill={palette.inlay} />
    )
  })

  const allowedFretsByString = useMemo(() => {
    if (layout !== 'threeNps') return null
    const lowestString = strings[strings.length - 1]
    let startFret = 1
    for (let f = 1; f <= 12; f += 1) {
      if (noteFromOpen(lowestString, f) === root) {
        startFret = f
        break
      }
    }
    return strings.map((openNote) => {
      const base: number[] = []
      for (let f = startFret; f <= fretCount; f += 1) {
        const n = noteFromOpen(openNote, f)
        if (scale.has(n)) {
          base.push(f)
          if (base.length === 3) break
        }
      }
      const octaves = base
        .map((f) => f + 12)
        .filter((f) => f <= fretCount)
      return new Set([...base, ...octaves])
    })
  }, [layout, scale, strings, root])

  const notes = strings.flatMap((openNote, stringIdx) =>
    Array.from({ length: fretCount + 1 }, (_, fretIdx) => {
      const fretNumber = fretIdx
      const note = noteFromOpen(openNote, fretNumber)
      if (!scale.has(note)) return null
      if (fretNumber !== 0 && allowedFretsByString && !allowedFretsByString[stringIdx].has(fretNumber)) return null
      const x = fretNumber === 0 ? xForOpenNote : xForNote(fretIdx - 1)
      const y = yForString(stringIdx)
      const isRoot = note === root
      const size = 24
      const half = size / 2
      const fill = isRoot ? 'rgba(94,234,212,0.92)' : 'rgba(226,232,240,0.9)'
      const stroke = isRoot ? 'rgba(94,234,212,1)' : 'rgba(148,163,184,0.95)'
      const textColor = '#0f172a'
      const label = display === 'degrees' ? degreeFor(note, root, mode) : note

      return (
        <g key={`${stringIdx}-${fretIdx}`}>
          <rect
            x={x - half}
            y={y - half}
            width={size}
            height={size}
            rx={5}
            ry={5}
            fill={fill}
            stroke={stroke}
            strokeWidth={1.4}
          />
          <text x={x} y={y + 4} textAnchor="middle" fill={textColor} fontSize={16} fontWeight={700}>
            {label}
          </text>
        </g>
      )
    })
  )

  return (
    <svg viewBox={`0 0 ${boardWidth} ${boardHeight}`} xmlns="http://www.w3.org/2000/svg" className="w-full">
      <defs>
        <clipPath id={clipId}>
          <rect
            x={boardRect.x + 30}
            y={boardRect.y + 30}
            width={boardRect.width - 60}
            height={boardRect.height - 60}
            rx={12}
            ry={12}
          />
        </clipPath>
        <filter id={grainId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.35" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect x={0} y={0} width={boardWidth} height={boardHeight} rx={18} ry={18} fill="none" stroke={palette.border} />
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={boardRect.x}
          y={boardRect.y}
          width={boardRect.width}
          height={boardRect.height}
          rx={12}
          ry={12}
          fill={palette.board}
          stroke={palette.border}
        />
        <rect
          x={boardRect.x}
          y={boardRect.y}
          width={boardRect.width}
          height={boardRect.height}
          rx={12}
          ry={12}
          fill={palette.grain}
          filter={`url(#${grainId})`}
        />
      </g>
      {fretNumbersTop}
      {stringLines}
      {frets}
      {fretNumbersBottom}
      {inlays}
      {notes}
    </svg>
  )
}

type SelectProps<T> = {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}

function Select<T extends string>({ label, value, onChange, options }: SelectProps<T>) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
      <span className="text-xs uppercase tracking-[0.14em] text-slate-300">{label}</span>
      <select
        className="bg-transparent text-sm font-semibold text-white focus:outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}

const LabelToggle = ({ value, onChange }: { value: DisplayMode; onChange: (v: DisplayMode) => void }) => (
  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
    <span className="text-xs uppercase tracking-[0.14em] text-slate-300">Labels</span>
    <div className="flex overflow-hidden rounded-md border border-white/10">
      <button
        type="button"
        className={`px-3 py-1 text-sm font-semibold transition ${
          value === 'notes' ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
        }`}
        onClick={() => onChange('notes')}
      >
        Notes
      </button>
      <button
        type="button"
        className={`px-3 py-1 text-sm font-semibold transition ${
          value === 'degrees' ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
        }`}
        onClick={() => onChange('degrees')}
      >
        Degrees
      </button>
    </div>
  </div>
)

const LayoutToggle = ({ value, onChange }: { value: LayoutMode; onChange: (v: LayoutMode) => void }) => (
  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
    <span className="text-xs uppercase tracking-[0.14em] text-slate-300">Layout</span>
    <div className="flex overflow-hidden rounded-md border border-white/10">
      <button
        type="button"
        className={`px-3 py-1 text-sm font-semibold transition ${
          value === 'all' ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
        }`}
        onClick={() => onChange('all')}
      >
        All notes
      </button>
      <button
        type="button"
        className={`px-3 py-1 text-sm font-semibold transition ${
          value === 'threeNps' ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'
        }`}
        onClick={() => onChange('threeNps')}
      >
        3NPS
      </button>
    </div>
  </div>
)

const App = () => {
  const [root, setRoot] = useState<Note>('C')
  const [mode, setMode] = useState<ModeId>('ionian')
  const [tuningId, setTuningId] = useState('6-standard')
  const [wood, setWood] = useState<WoodId>('ebony')
  const [display, setDisplay] = useState<DisplayMode>('notes')
  const [layout, setLayout] = useState<LayoutMode>('all')

  const tuning = tunings.find((t) => t.id === tuningId) ?? tunings[0]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-white">FretCodex - Fretboard Lab</h1>
          <p className="text-sm text-slate-300">Pick a root and mode to see the playable notes across the neck.</p>
        </div>
        <div className="surface card-glow space-y-4 p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Select label="Root" value={root} onChange={setRoot} options={chromatic.map((n) => ({ value: n, label: n }))} />
            <Select
              label="Mode"
              value={mode}
              onChange={(v) => setMode(v as ModeId)}
              options={Object.entries(modes).map(([id, info]) => ({ value: id as ModeId, label: info.label }))}
            />
            <Select
              label="Tuning"
              value={tuningId}
              onChange={setTuningId}
              options={tunings.map((t) => ({ value: t.id, label: t.label }))}
            />
            <Select
              label="Board"
              value={wood}
              onChange={(v) => setWood(v as WoodId)}
              options={Object.keys(woods).map((id) => ({
                value: id as WoodId,
                label: id.charAt(0).toUpperCase() + id.slice(1),
              }))}
            />
            <LabelToggle value={display} onChange={setDisplay} />
            <LayoutToggle value={layout} onChange={setLayout} />
          </div>
            <Fretboard root={root} mode={mode} strings={tuning.strings} wood={wood} display={display} layout={layout} />
        </div>
      </div>
    </div>
  )
}

const rootEl = document.getElementById('app')

if (!rootEl) {
  throw new Error('Root element not found')
}

ReactDOM.createRoot(rootEl).render(<App />)
