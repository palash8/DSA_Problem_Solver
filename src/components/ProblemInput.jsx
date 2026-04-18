import { useState } from 'react'
import { motion } from 'framer-motion'

const EXAMPLE_PROBLEM = `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].`

export default function ProblemInput({ onSolve, isLoading }) {
  const [problem, setProblem] = useState('')
  const [language, setLanguage] = useState('python')

  const handleSolve = () => {
    if (!problem.trim()) return
    onSolve(problem.trim(), language)
  }

  const loadExample = () => {
    setProblem(EXAMPLE_PROBLEM)
  }

  return (
    <div className="flex flex-col h-full gap-4 p-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Problem Statement</h2>
          <p className="text-xs text-slate-400">Paste any LeetCode-style problem</p>
        </div>
      </div>

      {/* Textarea */}
      <div className="relative flex-1">
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="Paste your LeetCode problem here…"
          className="w-full h-full min-h-[280px] bg-slate-800/60 border border-slate-700 rounded-xl p-4 text-sm text-slate-200
                     placeholder-slate-500 resize-none focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40
                     transition-colors leading-relaxed font-mono"
        />
        {!problem && (
          <button
            onClick={loadExample}
            className="absolute bottom-3 right-3 text-xs text-indigo-400 hover:text-indigo-300 bg-slate-700/60 px-2 py-1 rounded-md transition-colors"
          >
            Load example
          </button>
        )}
      </div>

      {/* Language Selector */}
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-2">Language</label>
        <div className="flex gap-2">
          {['python', 'java'].map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all border ${
                language === lang
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
              }`}
            >
              {lang === 'python' ? (
                <span className="flex items-center justify-center gap-2">
                  <span>🐍</span> Python
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>☕</span> Java
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Solve Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSolve}
        disabled={isLoading || !problem.trim()}
        className={`w-full py-3.5 rounded-xl text-sm font-semibold transition-all relative overflow-hidden
          ${isLoading || !problem.trim()
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40'
          }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Analyzing with Claude…
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Solve & Visualize
          </span>
        )}
      </motion.button>

      {/* Footer tip */}
      <p className="text-xs text-slate-500 text-center">
        Powered by Claude claude-sonnet-4-20250514 · Enter your API key in the header
      </p>
    </div>
  )
}
