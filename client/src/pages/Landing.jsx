import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Check, Clock, Play } from 'lucide-react';

const ROLES = [
  ['AI Engineer', 'Python, RAG, vector search', 'Implement a token bucket rate limiter for an LLM inference service with burst allowance.'],
  ['Software Engineer', 'Data structures, DP, graphs', 'Find the maximum path sum in a binary tree with negative weights in O(N) time.'],
  ['Full Stack Developer', 'React, Node.js, databases, APIs', 'Design an optimistic locking mechanism for concurrent inventory updates.'],
  ['Backend Developer', 'Concurrency, caching, queues', 'Implement a write-ahead log with an index for fast recovery.'],
  ['Frontend Developer', 'React patterns, rendering, CSS', 'Build a virtualized list that supports dynamic row heights.'],
  ['Data Scientist', 'Statistics, Pandas, ML', 'Calculate AUC-ROC from scratch given true labels and predicted probabilities.'],
];

const STEPS = [
  ['Set it up', 'Choose a role, a difficulty, and MCQ, DSA or both.'],
  ['Take the test', 'The timer starts, the navigation hides, and you code in the Monaco editor.'],
  ['Review your score', 'Code is checked against hidden test cases and saved to your dashboard.'],
];

const CODE = `def maxPathSum(root):
    best = float('-inf')

    def gain(node):
        nonlocal best
        if not node:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)
        return node.val + max(left, right)

    gain(root)
    return best`.split('\n');

const primary =
  'inline-flex items-center gap-2 rounded-full bg-[#F28C52] px-6 py-2.5 text-sm font-bold text-[#10291F] transition-colors hover:bg-[#FFA873]';
const wrap = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const heading = 'font-display text-3xl tracking-tight sm:text-4xl';

function Workspace() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-xl bg-[#FFFDF8] text-left">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2 text-xs">
        <span className="font-semibold">Software Engineer · Medium</span>
        <div className="flex gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <span
              key={n}
              className={`flex h-6 w-6 items-center justify-center rounded font-mono ${
                n === 2 ? 'bg-[#10291F] text-white' : n === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
        <span className="flex items-center gap-1.5 font-mono font-semibold">
          <Clock className="h-3.5 w-3.5" /> 24:18
        </span>
      </div>

      <div className="grid min-h-0 flex-1 md:grid-cols-[0.8fr_1.2fr]">
        <div className="border-b border-slate-200 p-4 text-xs leading-relaxed md:border-b-0 md:border-r">
          <h3 className="text-sm font-bold">Binary Tree Maximum Path Sum</h3>
          <p className="mt-2 text-slate-600">
            Return the maximum path sum of any non-empty path. A path follows edges and visits each node at most once.
          </p>
          <div className="mt-4 rounded-lg bg-slate-100 p-3 font-mono">
            <p>Input: [-10, 9, 20, null, null, 15, 7]</p>
            <p>Output: 42</p>
          </div>
        </div>

        <div className="overflow-auto bg-[#0B1F18] py-2 font-mono text-[11px] leading-[17px] text-slate-200">
          {CODE.map((line, i) => (
            <div key={i} className="flex whitespace-pre">
              <span className="w-9 shrink-0 pr-3 text-right text-slate-500">{i + 1}</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-xs">
        <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
          <Check className="h-4 w-4" /> 3 of 3 test cases passed
        </span>
        <span className="flex items-center gap-1.5 rounded-md bg-[#10291F] px-3 py-1.5 font-semibold text-white">
          <Play className="h-3 w-3 fill-current" /> Run code
        </span>
      </div>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const [role, setRole] = useState(1);
  const start = user ? '/create' : '/register';

  return (
    <div className="bg-[#F4F1E8] text-[#10291F]">
      <section className="flex flex-col bg-[#10291F] px-4 pt-6 text-[#F4F1E8] lg:h-[calc(100svh-3.5rem)] lg:min-h-[540px]">
        <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col text-center">
          <h1 className="font-display text-[clamp(2.5rem,9svh,4.5rem)] leading-none tracking-tight">
            Walk in <span className="text-[#F28C52]">already tested.</span>
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[#F4F1E8]/75">
            Timed MCQ and coding tests for your role, with your code run and graded for you.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
            <Link to={start} className={primary}>
              {user ? 'New assessment' : 'Start practicing'} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="text-sm font-semibold underline underline-offset-4">
              {user ? 'Go to dashboard' : 'Sign in'}
            </Link>
          </div>
          <div className="mt-5 flex min-h-0 flex-1 flex-col rounded-t-2xl bg-[#F28C52] p-2 pb-0 text-[#10291F]">
            <Workspace />
          </div>
        </div>
      </section>

      <section className={`${wrap} py-20 text-center`}>
        <h2 className={heading}>What are you preparing for?</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {ROLES.map(([title], i) => (
            <button
              key={title}
              type="button"
              aria-pressed={i === role}
              onClick={() => setRole(i)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                i === role ? 'border-[#10291F] bg-[#10291F] text-[#F4F1E8]' : 'border-[#10291F]/25 hover:border-[#10291F]'
              }`}
            >
              {title}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mx-auto mt-10 max-w-3xl">
          <p className="font-display text-3xl leading-snug">“{ROLES[role][2]}”</p>
          <p className="mt-4 text-sm text-[#10291F]/60">Covers {ROLES[role][1]}</p>
        </div>
      </section>

      <section className="border-y border-[#10291F]/15 bg-[#EAE5D6]">
        <div className={`${wrap} py-20`}>
          <h2 className={heading}>How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-[#10291F] pt-4">
                <span className="font-mono text-xs text-slate-500">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-10`}>
        <div>
          <p className="font-bold">MockTest</p>
          <p className="text-xs text-slate-500">React, Express, FastAPI, MongoDB and Groq</p>
        </div>
        <Link to={start} className={primary}>
          {user ? 'Create an assessment' : 'Create your first test'} <ArrowRight className="h-4 w-4" />
        </Link>
      </footer>
    </div>
  );
}