import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'

hljs.registerLanguage('python', python)
hljs.registerLanguage('java', java)

// Inline dark theme styles to avoid needing an extra CSS import path
const HLJS_DARK_STYLE = `
.hljs { color: #abb2bf; }
.hljs-comment, .hljs-quote { color: #5c6370; font-style: italic; }
.hljs-doctag, .hljs-keyword, .hljs-formula { color: #c678dd; }
.hljs-section, .hljs-name, .hljs-selector-tag, .hljs-deletion,
.hljs-subst { color: #e06c75; }
.hljs-literal { color: #56b6c2; }
.hljs-string, .hljs-regexp, .hljs-addition,
.hljs-attribute, .hljs-meta .hljs-string { color: #98c379; }
.hljs-attr, .hljs-variable, .hljs-template-variable,
.hljs-type, .hljs-selector-class, .hljs-selector-attr,
.hljs-selector-pseudo, .hljs-number { color: #d19a66; }
.hljs-symbol, .hljs-bullet, .hljs-link, .hljs-meta,
.hljs-selector-id, .hljs-title { color: #61afef; }
.hljs-built_in, .hljs-title.class_, .hljs-class .hljs-title { color: #e6c07b; }
.hljs-emphasis { font-style: italic; }
.hljs-strong { font-weight: bold; }
.hljs-link { text-decoration: underline; }
`

function LineNumbers({ code }) {
  const lines = code.split('\n')
  return (
    <div className="flex-shrink-0 select-none text-right pr-4 border-r border-slate-700/60 mr-4">
      {lines.map((_, i) => (
        <div key={i} className="text-xs text-slate-600 leading-7">
          {i + 1}
        </div>
      ))}
    </div>
  )
}

export default function CodePanel({ data, language }) {
  const codeRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const code = data?.code?.[language] ?? ''

  useEffect(() => {
    if (codeRef.current && code) {
      codeRef.current.removeAttribute('data-highlighted')
      hljs.highlightElement(codeRef.current)
    }
  }, [code, language])

  const handleCopy = () => {
    if (!code) return
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-3xl">
          💻
        </div>
        <div>
          <p className="text-slate-300 font-medium">No code generated yet</p>
          <p className="text-sm text-slate-500 mt-1">Solve a problem to see the solution</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-full p-5 gap-4"
    >
      {/* Inject hljs theme */}
      <style>{HLJS_DARK_STYLE}</style>

      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Traffic lights */}
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs text-slate-500 ml-2 font-mono">
            solution.{language === 'python' ? 'py' : 'java'}
          </span>
        </div>

        {/* Copy button */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleCopy}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all
            ${copied
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
            }`}
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </motion.button>
      </div>

      {/* Code block */}
      <div className="flex-1 overflow-auto bg-slate-950 border border-slate-800 rounded-xl p-4">
        <div className="flex">
          <LineNumbers code={code} />
          <pre className="flex-1 overflow-x-auto m-0">
            <code
              ref={codeRef}
              className={`language-${language}`}
              style={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                fontSize: '0.82rem',
                lineHeight: '1.75',
                background: 'transparent',
                padding: 0,
              }}
            >
              {code}
            </code>
          </pre>
        </div>
      </div>

      {/* Complexity hint (if any) */}
      {data.pattern && (
        <div className="flex gap-3 text-xs text-slate-500">
          <span className="bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-1.5">
            Pattern: <span className="text-indigo-400 font-medium">{data.pattern}</span>
          </span>
          <span className="bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-1.5">
            Difficulty: <span className="text-amber-400 font-medium">{data.difficulty}</span>
          </span>
        </div>
      )}
    </motion.div>
  )
}
