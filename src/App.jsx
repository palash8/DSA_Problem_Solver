import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ProblemInput from './components/ProblemInput'
import ApproachPanel from './components/ApproachPanel'
import Visualizer from './components/Visualizer'
import CodePanel from './components/CodePanel'

const CLAUDE_MODEL = 'claude-sonnet-4-20250514'

const SYSTEM_PROMPT = `You are a DSA (Data Structures and Algorithms) expert. When given a programming problem, you must respond ONLY with a valid JSON object — no markdown fences, no extra text, just raw JSON.

The JSON must follow this exact schema:
{
  "pattern": "<e.g. Sliding Window, Two Pointers, BFS, DFS, Dynamic Programming, Binary Search, Hash Map, Stack, Graph, Backtracking, Greedy>",
  "difficulty": "<Easy | Medium | Hard>",
  "approach": "<2-4 sentence plain English explanation of the algorithm strategy>",
  "steps": [
    { "description": "<what happens in this step>", "highlight": [<array of 0-based indices/node ids that are active/highlighted in this step>] }
  ],
  "code": {
    "python": "<complete, well-commented Python solution>",
    "java": "<complete, well-commented Java solution>"
  },
  "visualizer_type": "<array | tree | graph | stack | dp>"
}

Rules:
- steps must have at least 4 and at most 12 entries, walking through the algorithm
- highlight arrays contain integer indices relevant to the visualizer_type:
  - array: 0-based indices of array elements currently being examined (e.g. left/right pointers)
  - tree/graph: 0-based node IDs currently being visited
  - stack: current stack contents as values
  - dp: 0-based flat indices of cells currently being computed
- code must be complete and runnable with inline comments on key lines
- Return ONLY the JSON, nothing else.`

async function callClaude(apiKey, problem, language) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Solve this problem and respond with the JSON schema described:\n\n${problem}\n\nPreferred language for the explanation: ${language}`,
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()
  const text = data.content?.[0]?.text ?? ''

  // Strip any accidental markdown fences
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  return JSON.parse(cleaned)
}

const TABS = [
  { id: 'approach',    label: 'Approach',    icon: '🧠' },
  { id: 'visualizer',  label: 'Visualizer',  icon: '🎬' },
  { id: 'code',        label: 'Code',        icon: '💻' },
]

export default function App() {
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('approach')
  const [language, setLanguage] = useState('python')

  const handleSolve = async (problem, lang) => {
    if (!apiKey.trim()) {
      setError('Please enter your Anthropic API key in the header.')
      return
    }
    setLanguage(lang)
    setError('')
    setResult(null)
    setIsLoading(true)
    setActiveTab('approach')

    try {
      const data = await callClaude(apiKey.trim(), problem, lang)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Something went wrong. Check your API key and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col">

      {/* ── Top Navigation Bar ── */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/25">
            D
          </div>
          <div>
            <span className="text-sm font-bold text-white tracking-tight">DSA Visual Solver</span>
            <span className="ml-2 text-xs text-slate-500">powered by Claude</span>
          </div>
        </div>

        {/* API Key input */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-… API Key"
              className="bg-slate-800 border border-slate-700 text-xs text-slate-300 rounded-lg px-3 py-2 pr-8
                         w-56 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors"
            />
            <button
              onClick={() => setShowKey(v => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showKey ? (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
          {apiKey && (
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-400/50" title="API key set" />
          )}
        </div>
      </header>

      {/* ── Main Layout ── */}
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 57px)' }}>

        {/* ── Left Panel: Problem Input ── */}
        <div className="w-[380px] min-w-[320px] flex-shrink-0 border-r border-slate-800/80 overflow-y-auto bg-slate-900/40">
          <ProblemInput onSolve={handleSolve} isLoading={isLoading} />
        </div>

        {/* ── Right Panel: Tabs ── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 px-5 py-3 bg-red-500/10 border-b border-red-500/20 text-sm text-red-400"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
                <button onClick={() => setError('')} className="ml-auto text-red-400/70 hover:text-red-300">✕</button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading overlay */}
          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 px-5 py-3 bg-indigo-500/10 border-b border-indigo-500/20 text-sm text-indigo-300"
              >
                <svg className="w-4 h-4 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing problem with Claude claude-sonnet-4-20250514…
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tab Bar */}
          <div className="flex border-b border-slate-800/80 bg-slate-900/40 px-4 pt-2">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors mr-1 rounded-t-lg
                  ${activeTab === tab.id
                    ? 'text-white bg-slate-800/60'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                  }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'approach' && (
                <motion.div
                  key="approach"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <ApproachPanel data={result} />
                </motion.div>
              )}
              {activeTab === 'visualizer' && (
                <motion.div
                  key="visualizer"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <Visualizer data={result} />
                </motion.div>
              )}
              {activeTab === 'code' && (
                <motion.div
                  key="code"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <CodePanel data={result} language={language} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
