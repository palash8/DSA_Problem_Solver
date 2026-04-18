import { motion } from 'framer-motion'

const DIFFICULTY_COLORS = {
  Easy:   { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  Medium: { bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/30'   },
  Hard:   { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/30'     },
}

const PATTERN_ICONS = {
  'Sliding Window':    '🪟',
  'Two Pointers':      '👆',
  'BFS':               '🌊',
  'DFS':               '🔍',
  'Dynamic Programming': '📊',
  'Binary Search':     '🔎',
  'Hash Map':          '🗂️',
  'Stack':             '📚',
  'Queue':             '📋',
  'Graph':             '🕸️',
  'Tree':              '🌳',
  'Backtracking':      '↩️',
  'Greedy':            '💰',
  'Divide and Conquer':'⚔️',
}

export default function ApproachPanel({ data }) {
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-3xl">
          🧠
        </div>
        <div>
          <p className="text-slate-300 font-medium">No analysis yet</p>
          <p className="text-sm text-slate-500 mt-1">Paste a problem and click Solve</p>
        </div>
      </div>
    )
  }

  const { pattern, difficulty, approach, steps } = data
  const diffStyle = DIFFICULTY_COLORS[difficulty] || DIFFICULTY_COLORS.Medium
  const patternIcon = PATTERN_ICONS[pattern] || '⚡'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-5 p-5 overflow-y-auto"
    >
      {/* Pattern + Difficulty badges */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-4 py-1.5">
          <span className="text-lg">{patternIcon}</span>
          <span className="text-sm font-semibold text-indigo-300">{pattern}</span>
        </div>
        <div className={`flex items-center gap-1.5 ${diffStyle.bg} border ${diffStyle.border} rounded-full px-3 py-1.5`}>
          <span className={`text-xs font-semibold ${diffStyle.text}`}>{difficulty}</span>
        </div>
      </div>

      {/* Approach explanation */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Approach Explanation
        </h3>
        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{approach}</p>
      </div>

      {/* Steps */}
      {steps && steps.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Algorithm Steps
          </h3>
          <div className="flex flex-col gap-2">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.25 }}
                className="flex gap-3 bg-slate-800/40 border border-slate-700/50 rounded-lg p-3"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
                  <span className="text-xs font-bold text-indigo-300">{idx + 1}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
