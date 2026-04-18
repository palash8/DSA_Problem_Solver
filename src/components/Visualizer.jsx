import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─────────────────────────────────────────────
   Array / String Visualizer
   ───────────────────────────────────────────── */
function ArrayVisualizer({ steps, currentStep }) {
  const step = steps[currentStep]
  if (!step) return null
  const highlight = step.highlight ?? []

  // Try to extract array values from the step description or use indices
  const maxLen = Math.max(...steps.map(s => (s.highlight ?? []).length > 0
    ? Math.max(...(s.highlight ?? [0])) + 1 : 0), 1)
  const cellCount = Math.max(maxLen, highlight.length > 0 ? Math.max(...highlight) + 1 : 0, 6)

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="relative flex gap-1.5 flex-wrap justify-center">
        {Array.from({ length: cellCount }).map((_, i) => {
          const isHighlighted = highlight.includes(i)
          return (
            <div key={i} className="relative flex flex-col items-center">
              {/* Pointer label above */}
              {isHighlighted && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -top-7 text-xs font-bold text-violet-300 whitespace-nowrap"
                >
                  {highlight.indexOf(i) === 0 ? 'L' : highlight.indexOf(i) === 1 ? 'R' : '↑'}
                </motion.div>
              )}
              <motion.div
                layout
                animate={{
                  backgroundColor: isHighlighted ? '#6d28d9' : '#1e2a3a',
                  borderColor: isHighlighted ? '#7c3aed' : '#334155',
                  scale: isHighlighted ? 1.1 : 1,
                  boxShadow: isHighlighted ? '0 0 16px rgba(109,40,217,0.5)' : 'none',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="w-12 h-12 border-2 rounded-lg flex items-center justify-center text-sm font-bold text-white cursor-default select-none"
              >
                {i}
              </motion.div>
              {/* Index below */}
              <span className="text-xs text-slate-500 mt-1">{i}</span>
            </div>
          )
        })}
      </div>

      {/* Pointer arrow line */}
      {highlight.length >= 2 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-1 text-xs text-violet-400 font-mono"
        >
          <span className="bg-violet-900/40 border border-violet-700/50 rounded px-2 py-1">
            L={highlight[0]}
          </span>
          <span className="text-slate-500">{'←→'}</span>
          <span className="bg-indigo-900/40 border border-indigo-700/50 rounded px-2 py-1">
            R={highlight[highlight.length - 1]}
          </span>
          <span className="text-slate-500 ml-2">window size = {highlight[highlight.length - 1] - highlight[0] + 1}</span>
        </motion.div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────
   Stack / Queue Visualizer
   ───────────────────────────────────────────── */
function StackVisualizer({ steps, currentStep }) {
  const step = steps[currentStep]
  if (!step) return null
  const highlight = step.highlight ?? []
  const items = highlight.map((v, i) => ({ val: v, idx: i }))

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Stack (top ↑)</div>
      <div className="flex flex-col-reverse gap-1.5 min-w-[120px]">
        <AnimatePresence>
          {items.map((item, i) => (
            <motion.div
              key={`${item.val}-${i}`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22, delay: i * 0.04 }}
              className={`flex items-center justify-center h-11 rounded-lg border-2 text-sm font-bold
                ${i === items.length - 1
                  ? 'bg-violet-700/60 border-violet-500 text-violet-100 shadow-lg shadow-violet-700/30'
                  : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
            >
              {item.val}
              {i === items.length - 1 && (
                <span className="ml-2 text-xs text-violet-300 font-normal">← top</span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <div className="text-slate-500 text-sm text-center py-4">Empty</div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   DP Grid Visualizer
   ───────────────────────────────────────────── */
function DPVisualizer({ steps, currentStep }) {
  // Build a cumulative grid from steps: each step's highlight indices fill in cells
  const COLS = 6
  const totalCells = Math.max(...steps.map(s => {
    const h = s.highlight ?? []
    return h.length > 0 ? Math.max(...h) + 1 : 0
  }), COLS)
  const ROWS = Math.ceil(totalCells / COLS)

  // Cells filled up to and including currentStep
  const filledCells = new Set()
  for (let s = 0; s <= currentStep; s++) {
    (steps[s].highlight ?? []).forEach(c => filledCells.add(c))
  }
  const activeHighlight = new Set(steps[currentStep]?.highlight ?? [])

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="text-xs text-slate-400 uppercase tracking-wider">DP Table</div>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(44px, 1fr))` }}
      >
        {Array.from({ length: ROWS * COLS }).map((_, i) => {
          const isActive = activeHighlight.has(i)
          const isFilled = filledCells.has(i)
          return (
            <motion.div
              key={i}
              animate={{
                backgroundColor: isActive ? '#5b21b6' : isFilled ? '#1e3a5f' : '#1e293b',
                borderColor: isActive ? '#7c3aed' : isFilled ? '#2563eb' : '#334155',
                scale: isActive ? 1.08 : 1,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="w-11 h-11 border-2 rounded-lg flex items-center justify-center text-xs font-mono font-bold text-white"
            >
              {i}
            </motion.div>
          )
        })}
      </div>
      <div className="flex gap-4 text-xs mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-violet-700 border border-violet-500 inline-block" />
          <span className="text-slate-400">Current cell</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-blue-900 border border-blue-600 inline-block" />
          <span className="text-slate-400">Filled</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700 inline-block" />
          <span className="text-slate-400">Pending</span>
        </span>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Tree / Graph Visualizer (simple node layout)
   ───────────────────────────────────────────── */
function TreeVisualizer({ steps, currentStep }) {
  const step = steps[currentStep]
  if (!step) return null
  const highlighted = new Set(step.highlight ?? [])

  // Build a visited set up to currentStep for path visualization
  const visited = new Set()
  for (let s = 0; s <= currentStep; s++) {
    (steps[s].highlight ?? []).forEach(n => visited.add(n))
  }

  // Determine total nodes from all steps
  const allNodes = new Set()
  steps.forEach(s => (s.highlight ?? []).forEach(n => allNodes.add(n)))
  const maxNode = allNodes.size > 0 ? Math.max(...allNodes) : 6
  const nodeCount = Math.max(maxNode + 1, 7)

  // Build a simple binary tree layout
  // Level 0: node 0 (root)
  // Level 1: nodes 1,2
  // Level 2: nodes 3,4,5,6
  // etc.
  const levels = []
  let idx = 0
  let levelSize = 1
  while (idx < nodeCount) {
    const level = []
    for (let i = 0; i < levelSize && idx < nodeCount; i++, idx++) {
      level.push(idx)
    }
    levels.push(level)
    levelSize *= 2
  }

  const SVG_W = 500
  const LEVEL_H = 70
  const SVG_H = levels.length * LEVEL_H + 40

  // Compute x positions for each node
  const nodePos = {}
  levels.forEach((level, li) => {
    const totalWidth = SVG_W
    const step = totalWidth / (level.length + 1)
    level.forEach((n, ni) => {
      nodePos[n] = { x: step * (ni + 1), y: 30 + li * LEVEL_H }
    })
  })

  // Build edges (binary tree parent-child)
  const edges = []
  for (let n = 1; n < nodeCount; n++) {
    const parent = Math.floor((n - 1) / 2)
    if (nodePos[parent] && nodePos[n]) {
      edges.push({ from: parent, to: n })
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 py-2 overflow-x-auto">
      <svg
        width={SVG_W}
        height={SVG_H}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="max-w-full"
      >
        {/* Edges */}
        {edges.map(({ from, to }) => {
          const isHighlightedEdge = visited.has(from) && visited.has(to)
          return (
            <motion.line
              key={`${from}-${to}`}
              x1={nodePos[from].x}
              y1={nodePos[from].y}
              x2={nodePos[to].x}
              y2={nodePos[to].y}
              stroke={isHighlightedEdge ? '#7c3aed' : '#334155'}
              strokeWidth={isHighlightedEdge ? 2.5 : 1.5}
              animate={{
                stroke: isHighlightedEdge ? '#7c3aed' : '#334155',
                strokeWidth: isHighlightedEdge ? 2.5 : 1.5,
              }}
              transition={{ duration: 0.3 }}
            />
          )
        })}

        {/* Nodes */}
        {Object.entries(nodePos).map(([nStr, pos]) => {
          const n = parseInt(nStr, 10)
          const isActive = highlighted.has(n)
          const isVisited = visited.has(n)
          return (
            <g key={n}>
              <motion.circle
                cx={pos.x}
                cy={pos.y}
                r={18}
                animate={{
                  fill: isActive ? '#6d28d9' : isVisited ? '#1e3a5f' : '#1e293b',
                  stroke: isActive ? '#a78bfa' : isVisited ? '#3b82f6' : '#475569',
                  strokeWidth: isActive ? 2.5 : 1.5,
                  r: isActive ? 20 : 18,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              />
              <text
                x={pos.x}
                y={pos.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs font-bold"
                fill={isActive ? '#e9d5ff' : '#94a3b8'}
                fontSize="11"
                fontWeight="700"
              >
                {n}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="flex gap-4 text-xs mt-1">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-violet-700 border border-violet-400 inline-block" />
          <span className="text-slate-400">Current node</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-900 border border-blue-500 inline-block" />
          <span className="text-slate-400">Visited</span>
        </span>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Graph (adjacency) Visualizer
   ───────────────────────────────────────────── */
function GraphVisualizer({ steps, currentStep }) {
  const step = steps[currentStep]
  if (!step) return null
  const highlighted = new Set(step.highlight ?? [])

  const visited = new Set()
  for (let s = 0; s <= currentStep; s++) {
    (steps[s].highlight ?? []).forEach(n => visited.add(n))
  }

  const allNodes = new Set()
  steps.forEach(s => (s.highlight ?? []).forEach(n => allNodes.add(n)))
  const nodeList = Array.from(allNodes).sort((a, b) => a - b)
  const nodeCount = nodeList.length || 6

  // Circular layout
  const SVG_W = 340, SVG_H = 280, R = 100
  const cx = SVG_W / 2, cy = SVG_H / 2
  const nodePos = {}
  nodeList.forEach((n, i) => {
    const angle = (2 * Math.PI * i) / nodeCount - Math.PI / 2
    nodePos[n] = { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) }
  })

  // Build edges between consecutive highlighted nodes across steps
  const edgeSet = new Set()
  for (let s = 1; s <= currentStep; s++) {
    const prev = steps[s - 1].highlight ?? []
    const curr = steps[s].highlight ?? []
    curr.forEach(c => {
      if (prev.length > 0 && nodePos[prev[0]] && nodePos[c]) {
        const key = [Math.min(prev[0], c), Math.max(prev[0], c)].join('-')
        edgeSet.add(key)
      }
    })
  }

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`}>
        {Array.from(edgeSet).map(key => {
          const [a, b] = key.split('-').map(Number)
          if (!nodePos[a] || !nodePos[b]) return null
          return (
            <motion.line
              key={key}
              x1={nodePos[a].x} y1={nodePos[a].y}
              x2={nodePos[b].x} y2={nodePos[b].y}
              stroke="#7c3aed" strokeWidth={2}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
            />
          )
        })}

        {nodeList.map(n => {
          const pos = nodePos[n]
          const isActive = highlighted.has(n)
          const isVisited = visited.has(n)
          return (
            <g key={n}>
              <motion.circle
                cx={pos.x} cy={pos.y} r={16}
                animate={{
                  fill: isActive ? '#6d28d9' : isVisited ? '#1e3a5f' : '#1e293b',
                  stroke: isActive ? '#a78bfa' : isVisited ? '#3b82f6' : '#475569',
                  strokeWidth: isActive ? 2.5 : 1.5,
                  r: isActive ? 18 : 16,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              />
              <text
                x={pos.x} y={pos.y + 1}
                textAnchor="middle" dominantBaseline="middle"
                fill={isActive ? '#e9d5ff' : '#94a3b8'}
                fontSize="11" fontWeight="700"
              >
                {n}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Main Visualizer Component
   ───────────────────────────────────────────── */
export default function Visualizer({ data }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000) // ms per step

  const steps = data?.steps ?? []
  const vizType = data?.visualizer_type ?? 'array'
  const totalSteps = steps.length

  // Reset on new data
  useEffect(() => {
    setCurrentStep(0)
    setPlaying(false)
  }, [data])

  // Auto-play
  useEffect(() => {
    if (!playing) return
    if (currentStep >= totalSteps - 1) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setCurrentStep(s => s + 1), speed)
    return () => clearTimeout(timer)
  }, [playing, currentStep, totalSteps, speed])

  const prev = useCallback(() => {
    setPlaying(false)
    setCurrentStep(s => Math.max(0, s - 1))
  }, [])

  const next = useCallback(() => {
    setPlaying(false)
    setCurrentStep(s => Math.min(totalSteps - 1, s + 1))
  }, [totalSteps])

  const togglePlay = useCallback(() => {
    if (currentStep >= totalSteps - 1) setCurrentStep(0)
    setPlaying(p => !p)
  }, [currentStep, totalSteps])

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-3xl">
          🎬
        </div>
        <div>
          <p className="text-slate-300 font-medium">Visualizer empty</p>
          <p className="text-sm text-slate-500 mt-1">Solve a problem to see it animated</p>
        </div>
      </div>
    )
  }

  const currentStepData = steps[currentStep]
  const vizTypeLabel = {
    array: 'Array / Two Pointers',
    tree: 'Tree Traversal',
    graph: 'Graph BFS/DFS',
    stack: 'Stack / Queue',
    dp: 'Dynamic Programming',
  }[vizType] || vizType

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full p-5 gap-4"
    >
      {/* Visualizer type label */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {vizTypeLabel}
        </span>
        <span className="flex-1 h-px bg-slate-700/60" />
        <span className="text-xs text-slate-500">
          Step {Math.min(currentStep + 1, totalSteps)} / {totalSteps}
        </span>
      </div>

      {/* Visualization canvas */}
      <div className="flex-1 bg-slate-900/60 border border-slate-700/50 rounded-xl overflow-hidden flex items-center justify-center min-h-[200px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0.6, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="w-full px-4"
          >
            {vizType === 'array' && <ArrayVisualizer steps={steps} currentStep={currentStep} />}
            {vizType === 'stack' && <StackVisualizer steps={steps} currentStep={currentStep} />}
            {vizType === 'dp' && <DPVisualizer steps={steps} currentStep={currentStep} />}
            {vizType === 'tree' && <TreeVisualizer steps={steps} currentStep={currentStep} />}
            {vizType === 'graph' && <GraphVisualizer steps={steps} currentStep={currentStep} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Step description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="bg-slate-800/60 border border-slate-700/50 rounded-xl px-4 py-3 min-h-[52px] flex items-center"
        >
          <p className="text-sm text-slate-200 leading-relaxed">
            <span className="text-indigo-400 font-semibold mr-2">Step {currentStep + 1}:</span>
            {currentStepData?.description}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Progress bar */}
      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full"
          animate={{ width: totalSteps > 1 ? `${(currentStep / (totalSteps - 1)) * 100}%` : '100%' }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {/* Prev */}
        <button
          onClick={prev}
          disabled={currentStep === 0}
          className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center
                     disabled:opacity-30 hover:bg-slate-700 hover:border-slate-600 transition-colors"
        >
          <svg className="w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Play / Pause */}
        <button
          onClick={togglePlay}
          disabled={totalSteps === 0}
          className="flex-1 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 flex items-center justify-center gap-2
                     text-white text-sm font-medium transition-colors disabled:opacity-30"
        >
          {playing ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Pause
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              {currentStep >= totalSteps - 1 ? 'Replay' : 'Play'}
            </>
          )}
        </button>

        {/* Next */}
        <button
          onClick={next}
          disabled={currentStep >= totalSteps - 1}
          className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center
                     disabled:opacity-30 hover:bg-slate-700 hover:border-slate-600 transition-colors"
        >
          <svg className="w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Speed */}
        <div className="flex items-center gap-1.5 ml-2">
          <span className="text-xs text-slate-500">Speed</span>
          <select
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-300 rounded-lg px-2 py-1.5
                       focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value={2000}>0.5×</option>
            <option value={1000}>1×</option>
            <option value={500}>2×</option>
            <option value={250}>4×</option>
          </select>
        </div>
      </div>
    </motion.div>
  )
}
