import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import api from '../services/api';
import {
  Clock,
  Code2,
  FileQuestion,
  Play,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Send,
  X,
  RotateCcw,
  Cpu,
  Zap,
  Layers,
  ShieldCheck,
} from 'lucide-react';

// ── Language metadata ─────────────────────────────────────────────────────────
const LANGUAGES = [
  { value: 'python', label: 'Python 3', monacoLang: 'python' },
  { value: 'javascript', label: 'JavaScript (Node)', monacoLang: 'javascript' },
  { value: 'java', label: 'Java 17', monacoLang: 'java' },
  { value: 'cpp', label: 'C++ (g++)', monacoLang: 'cpp' },
];

const DEFAULT_STARTERS = {
  python: `# Write your solution here\ndef solution():\n    pass\n`,
  javascript: `// Write your solution here\nfunction solution() {\n\n}\n`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n`,
  cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
};

const MONACO_OPTIONS = {
  fontSize: 13,
  fontFamily: "'JetBrains Mono', Menlo, Monaco, Consolas, monospace",
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on',
  glyphMargin: false,
  folding: true,
  lineDecorationsWidth: 4,
  lineNumbersMinChars: 3,
  renderLineHighlight: 'gutter',
  wordWrap: 'off',
  tabSize: 4,
  insertSpaces: true,
  automaticLayout: true,
  scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
  padding: { top: 12, bottom: 12 },
};

// Set to true to enable tab-switch proctoring alerts during active assessments
const ENABLE_PROCTORING = true;

export default function TakeTest() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qId]: { questionId, type, selectedOption?, code?, language? } }

  // per-question language selection
  const [qLanguage, setQLanguage] = useState({});

  // per-question run output (keyed by question ID to prevent leakage between questions)
  const [runOutputs, setRunOutputs] = useState({});
  const [runningCode, setRunningCode] = useState(false);

  // per-question custom stdin & expected output
  const [customInputs, setCustomInputs] = useState({});
  const [customExpectedOutputs, setCustomExpectedOutputs] = useState({});
  const [runMode, setRunMode] = useState('testcases'); // 'testcases' | 'custom'
  const [activeCaseTab, setActiveCaseTab] = useState(0); // 0, 1, 2, or 'hidden'
  const [, setTabSwitchCount] = useState(0);
  const [testPanelHeight, setTestPanelHeight] = useState(210);
  const [leftWidthPercent, setLeftWidthPercent] = useState(42);
  const [isResizing, setIsResizing] = useState(false);
  const rightPanelRef = useRef(null);
  const dsaContainerRef = useRef(null);
  const dragStateRef = useRef({ type: null, startY: 0, startHeight: 210 });

  const [testStarted, setTestStarted] = useState(true);

  // Proctoring: track tab switches when ENABLE_PROCTORING is true
  useEffect(() => {
    if (!ENABLE_PROCTORING || !testStarted) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [testStarted]);

  // Resilience: auto-save answers draft to localStorage
  useEffect(() => {
    if (!id || !testStarted || Object.keys(answers).length === 0) return;
    try {
      localStorage.setItem(`mock_test_draft_${id}`, JSON.stringify(answers));
    } catch {
      // ignore storage quota errors
    }
  }, [id, testStarted, answers]);

  const handleHorizontalPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsResizing(true);
    dragStateRef.current = { type: 'horizontal' };
  };

  const handleHorizontalPointerMove = (e) => {
    if (dragStateRef.current.type !== 'horizontal' || !dsaContainerRef.current) return;
    const rect = dsaContainerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setLeftWidthPercent(Math.min(70, Math.max(25, pct)));
  };

  const handleVerticalPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsResizing(true);
    dragStateRef.current = {
      type: 'vertical',
      startY: e.clientY,
      startHeight: testPanelHeight,
    };
  };

  const handleVerticalPointerMove = (e) => {
    if (dragStateRef.current.type !== 'vertical' || !rightPanelRef.current) return;
    const rect = rightPanelRef.current.getBoundingClientRect();
    const maxH = Math.max(220, rect.height - 150);
    const nextHeight = Math.min(maxH, Math.max(100, rect.bottom - e.clientY));
    setTestPanelHeight(nextHeight);
  };

  const handlePointerUp = (e) => {
    if (dragStateRef.current.type) {
      dragStateRef.current.type = null;
      setIsResizing(false);
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const [timeLeftSeconds, setTimeLeftSeconds] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Ready screen: shown after load, before the timer starts
  // Store the computed duration so the ready screen can show it
  const pendingDurationRef = useRef(null);

  // Load test
  useEffect(() => {
      const fetchTestSession = async () => {
        try {
          setLoading(true);
          const res = await api.get(`/tests/${id}`);
          const testData = res.data.test;
          setTest(testData);

          if (testData.status === 'SUBMITTED') {
            navigate(`/test/${id}/result`, { replace: true });
            return;
          }

          if (testData.status === 'CREATED') {
            navigate(`/test/${id}`, { replace: true });
            return;
          }

          if (testData.expiresAt) {
            const expireTime = new Date(testData.expiresAt).getTime();
            const remaining = Math.max(0, Math.floor((expireTime - Date.now()) / 1000));
            setTimeLeftSeconds(remaining);
          } else {
            setTimeLeftSeconds((testData.durationMinutes || 30) * 60);
          }

          let savedDraft = {};
          try {
            const rawDraft = localStorage.getItem(`mock_test_draft_${id}`);
            if (rawDraft) savedDraft = JSON.parse(rawDraft);
          } catch {
            savedDraft = {};
          }

          // Initialise default answers and per-question language
          const initAnswers = {};
          const initLangs = {};
          testData.questionIds?.forEach((q) => {
            const draftAns = savedDraft[q._id];
            if (q.type === 'DSA') {
              const lang = draftAns?.language || 'java';
              initLangs[q._id] = lang;
              initAnswers[q._id] = {
                questionId: q._id,
                type: 'DSA',
                code: draftAns?.code ?? '',
                language: lang,
              };
            } else {
              initAnswers[q._id] = {
                questionId: q._id,
                type: 'MCQ',
                selectedOption: draftAns?.selectedOption ?? null,
              };
            }
          });
          setAnswers(initAnswers);
          setQLanguage(initLangs);
        } catch (err) {
          console.error('Failed to load test:', err);
        } finally {
          setLoading(false);
        }
      };

      fetchTestSession();
    }, [id, navigate]);

  // Countdown timer — only runs after user clicks Start
  useEffect(() => {
    if (!testStarted || timeLeftSeconds === null || timeLeftSeconds <= 0) return;
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [testStarted, timeLeftSeconds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Called when user clicks "Start Assessment" on the ready screen
  const handleStartTest = () => {
    setTimeLeftSeconds(pendingDurationRef.current);
    setTestStarted(true);
  };

  const formatTimer = (secs) => {
    if (secs === null) return '--:--';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = test?.questionIds?.[currentIndex];
  const currentQId = currentQuestion?._id;
  const currentAnswer = currentQId ? answers[currentQId] : null;
  const currentLang = (currentQId && qLanguage[currentQId]) || 'java';
  const currentRunOutput = currentQId ? runOutputs[currentQId] : null;
  const currentCustomInput = currentQId ? (customInputs[currentQId] || '') : '';

  // Update MCQ answer
  const handleSelectOption = (optIndex) => {
    if (!currentQId) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQId]: {
        ...prev[currentQId],
        questionId: currentQId,
        type: 'MCQ',
        selectedOption: optIndex,
      },
    }));
  };

  // Update DSA code (memoised to avoid Monaco re-renders)
  const handleCodeChange = useCallback((newCode) => {
    if (!currentQId) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQId]: {
        ...prev[currentQId],
        code: newCode || '',
        language: currentLang,
      },
    }));
  }, [currentQId, currentLang]);

  // Switch language + load starter code
  const handleLanguageSwitch = (lang) => {
    if (!currentQId) return;
    setQLanguage((prev) => ({ ...prev, [currentQId]: lang }));
    const starter = currentQuestion?.starterCode?.[lang] || DEFAULT_STARTERS[lang] || '';
    setAnswers((prev) => ({
      ...prev,
      [currentQId]: { ...prev[currentQId], code: starter, language: lang },
    }));
    // Clear output when language changes
    setRunOutputs((prev) => ({ ...prev, [currentQId]: null }));
  };

  // Run code (either against all 15 test cases or custom stdin)
  const handleRunCode = async (overrideMode) => {
    if (!currentQId) return;
    const activeMode = typeof overrideMode === 'string' ? overrideMode : runMode;
    const code = currentAnswer?.code || '';
    if (!code.trim()) {
      setRunOutputs((prev) => ({
        ...prev,
        [currentQId]: { mode: activeMode, error: 'Please write some code before running.', success: false },
      }));
      return;
    }
    setRunningCode(true);
    setRunOutputs((prev) => ({ ...prev, [currentQId]: null }));
    try {
      if (activeMode === 'custom') {
        const stdinInput = currentCustomInput || '';
        const expectedOut = customExpectedOutputs[currentQId] || '';
        const res = await api.post(`/tests/${id}/run-code`, {
          questionId: currentQId,
          code,
          language: currentLang,
          input: stdinInput,
          expectedOutput: expectedOut,
          mode: 'custom',
        });
        setRunOutputs((prev) => ({
          ...prev,
          [currentQId]: { mode: 'custom', ...res.data.result },
        }));
      } else {
        const res = await api.post(`/tests/${id}/run-code`, {
          questionId: currentQId,
          code,
          language: currentLang,
          mode: 'testcases',
        });
        setRunOutputs((prev) => ({
          ...prev,
          [currentQId]: {
            mode: 'testcases',
            summary: res.data.summary,
            results: res.data.results,
          },
        }));
        setRunMode('result');
        setActiveCaseTab(0);
      }
    } catch (err) {
      setRunOutputs((prev) => ({
        ...prev,
        [currentQId]: {
          mode: activeMode,
          error: err.response?.data?.message || err.message || 'Execution failed',
          success: false,
        },
      }));
    } finally {
      setRunningCode(false);
    }
  };

  // Submit test (instant UI transition, grading completes in background)
  const handleSubmit = () => {
    setSubmitting(true);
    setShowSubmitModal(false);
    const answersPayload = Object.values(answers);
    api.post(`/tests/${id}/submit`, { answers: answersPayload }).catch((err) => {
      console.error('Background submit error:', err);
    });
    navigate(`/test/${id}/result`);
  };

  // Answer status calculation
  const totalQuestions = test?.questionIds?.length || 0;
  const answeredCount = Object.values(answers).filter((a) => {
    if (a.type === 'MCQ') return a.selectedOption !== null && a.selectedOption !== undefined;
    if (a.type === 'DSA') return a.code && a.code.trim().length > 30;
    return false;
  }).length;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--surface-page)]">
        <div className="w-8 h-8 border-2 border-[var(--brand-forest)] border-t-[var(--brand-orange)] rounded-full animate-spin"></div>
        <p className="text-[var(--text-secondary)] font-medium text-xs font-mono">Preparing assessment environment...</p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-page)] p-4">
        <div className="max-w-md w-full rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 text-center space-y-3">
          <h1 className="font-display text-2xl text-[var(--text-primary)]">Assessment unavailable</h1>
          <p className="text-sm text-[var(--text-secondary)]">This assessment could not be found or has expired.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-xs font-bold cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ── Ready Screen ────────────────────────────────────────────────────────────
  if (!testStarted) {
    const durationMins = Math.round((pendingDurationRef.current || 0) / 60);
    const formatLabel = {
      MCQ: 'MCQ Only',
      DSA: 'Only DSA',
      MCQ_DSA: 'MCQ + DSA',
    }[test.testType] || test.testType;

    return (
      <div className="min-h-screen bg-[var(--surface-page)] flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden">
          <div className="bg-[var(--brand-forest)] text-[var(--brand-cream)] px-6 py-5 space-y-1">
            <h1 className="font-display text-2xl leading-snug">{test.title}</h1>
            <p className="text-xs text-[#F4F1E8]/70">{formatLabel} · Review the details below before you begin</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-page)] border border-[var(--border-subtle)]">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Role</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{test.role}</p>
              </div>
              <div className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-page)] border border-[var(--border-subtle)]">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Difficulty</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{test.difficulty}</p>
              </div>
              <div className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-page)] border border-[var(--border-subtle)]">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Questions</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{test.questionIds?.length || 0} Questions</p>
              </div>
              <div className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-page)] border border-[var(--border-subtle)]">
                <p className="text-[11px] font-medium text-[var(--text-muted)]">Duration</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{durationMins} minutes</p>
              </div>
            </div>
            <div className="bg-[var(--semantic-warn-bg)] border border-[var(--semantic-warn-border)] rounded-[var(--radius-control)] p-3 space-y-1 text-xs text-[var(--semantic-warn-text)]">
              <p className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                Before you start
              </p>
              <ul className="space-y-0.5 list-disc list-inside">
                <li>The timer starts the moment you click Start Assessment</li>
                <li>Your progress is auto-saved in your browser</li>
                <li>Submitting early is allowed via the Submit button</li>
              </ul>
            </div>
            <button
              onClick={handleStartTest}
              className="w-full py-2.5 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Assessment
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer text-center"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }
  // ── End Ready Screen ────────────────────────────────────────────────────────

  const monacoLanguage = LANGUAGES.find((l) => l.value === currentLang)?.monacoLang || 'python';

  return (
    <div className="h-screen overflow-hidden bg-[var(--surface-page)] text-[var(--text-primary)] flex flex-col selection:bg-[var(--brand-orange)] selection:text-[var(--brand-forest)]">
      {/* Top Test Header Bar (with inline Question Selector) */}
      <header className="shrink-0 z-30 bg-[var(--brand-forest)] text-[var(--brand-cream)] border-b border-[#F4F1E8]/10 px-3 sm:px-5 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="min-w-0">
              <h1 className="text-sm font-semibold truncate">
                {test.title}
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] text-[#F4F1E8]/70 font-mono">
                <span className="text-[var(--brand-orange)] font-semibold">{test.role}</span>
                <span>·</span>
                <span>{test.difficulty}</span>
                <span>·</span>
                <span>Q{currentIndex + 1}/{totalQuestions}</span>
              </div>
            </div>
          </div>

          {/* Inline Question Selector Palette */}
          <div className="hidden md:flex items-center gap-1 overflow-x-auto px-2" aria-label="Question navigator">
            {test.questionIds.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const qAns = answers[q._id];
              const isAnswered =
                q.type === 'MCQ'
                  ? qAns?.selectedOption !== null && qAns?.selectedOption !== undefined
                  : qAns?.code && qAns.code.trim().length > 20;

              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Question ${idx + 1}${isAnswered ? ' answered' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-7 h-7 rounded-md text-xs font-mono font-bold transition-colors flex items-center justify-center shrink-0 cursor-pointer ${isCurrent
                    ? 'bg-[var(--brand-orange)] text-[var(--brand-forest)]'
                    : isAnswered
                      ? 'bg-[#254A3A] text-[#C8E6D4] border border-[#3B6B56] hover:bg-[#2F5A47]'
                      : 'bg-[#F4F1E8]/10 text-[#F4F1E8]/80 hover:bg-[#F4F1E8]/20'
                    }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Countdown Timer & Submit */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-mono font-bold text-xs ${timeLeftSeconds !== null && timeLeftSeconds < 300
                ? 'bg-[#3D1D1E] border-[#9E2A2B] text-[#FCA5A5]'
                : 'bg-[#F4F1E8]/10 border-[#F4F1E8]/15 text-[var(--brand-cream)]'
                }`}
            >
              <Clock className="w-3.5 h-3.5 text-[var(--brand-orange)]" aria-hidden="true" />
              <span>{formatTimer(timeLeftSeconds)}</span>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-1.5 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Submit</span>
              <span className="sm:hidden">Submit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile question navigator */}
      <div className="md:hidden shrink-0 flex items-center gap-1 overflow-x-auto bg-[var(--brand-forest-deep)] px-3 py-1.5 border-b border-[#F4F1E8]/10">
        {test.questionIds.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const qAns = answers[q._id];
          const isAnswered =
            q.type === 'MCQ'
              ? qAns?.selectedOption !== null && qAns?.selectedOption !== undefined
              : qAns?.code && qAns.code.trim().length > 20;
          return (
            <button
              key={q._id}
              onClick={() => setCurrentIndex(idx)}
              className={`w-7 h-7 rounded-md text-xs font-mono font-bold flex items-center justify-center shrink-0 cursor-pointer ${isCurrent
                ? 'bg-[var(--brand-orange)] text-[var(--brand-forest)]'
                : isAnswered
                  ? 'bg-[#254A3A] text-[#C8E6D4]'
                  : 'bg-[#F4F1E8]/10 text-[#F4F1E8]/75'
                }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Question Workspace Body */}
      <main className="flex-1 min-h-0 max-w-7xl w-full mx-auto p-3 sm:p-4 overflow-hidden">
        {currentQuestion?.type === 'MCQ' ? (
          /* MCQ Question Layout: Left Question | Right Options */
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: Question */}
            <div className="bento-card p-5 sm:p-6 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono text-[var(--text-secondary)]">
                    <FileQuestion className="w-3.5 h-3.5 text-[var(--brand-orange)]" aria-hidden="true" />
                    Question {currentIndex + 1}
                  </span>

                  {currentQuestion.topics?.length > 0 && (
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {currentQuestion.topics.join(', ')}
                    </span>
                  )}
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-relaxed font-sans">
                  {currentQuestion.title}
                </h2>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] font-mono">
                Multiple Choice · Single Correct Answer
              </div>
            </div>

            {/* Right: Options */}
            <div className="bento-card p-5 sm:p-6 flex flex-col overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
                  Select an option
                </span>
                {currentAnswer?.selectedOption !== null && currentAnswer?.selectedOption !== undefined && (
                  <button
                    type="button"
                    onClick={() => handleSelectOption(null)}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer font-mono"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Clear Response</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                {currentQuestion.options?.map((optionText, optIdx) => {
                  const isSelected = currentAnswer?.selectedOption === optIdx;
                  return (
                    <button
                      type="button"
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      aria-pressed={isSelected}
                      className={`w-full text-left cursor-pointer p-3.5 rounded-[var(--radius-control)] border transition-colors flex items-start gap-3 ${isSelected
                        ? 'border-[var(--brand-forest)] bg-[var(--surface-muted)] text-[var(--text-primary)] font-medium'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-white'
                        }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold font-mono shrink-0 ${isSelected
                          ? 'border-[var(--brand-forest)] bg-[var(--brand-forest)] text-[var(--brand-orange)]'
                          : 'border-[var(--border-strong)] text-[var(--text-secondary)] bg-[var(--surface-page)]'
                          }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="text-xs sm:text-sm leading-relaxed">{optionText}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* DSA Coding Split-Pane Layout (LeetCode 3-view with draggable resizers) */
          <div
            ref={dsaContainerRef}
            style={{ '--left-w': `${leftWidthPercent}%` }}
            className={`h-full flex flex-col lg:flex-row gap-3 lg:gap-0 ${isResizing ? 'select-none' : ''}`}
          >
            {/* Left Panel: Problem statement & constraints */}
            <div className="w-full lg:w-[var(--left-w)] h-full min-h-0 flex flex-col">
              <div className="bento-card p-5 space-y-5 h-full overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono text-[var(--text-secondary)]">
                    <Code2 className="w-3.5 h-3.5 text-[var(--brand-orange)]" aria-hidden="true" />
                    Coding Challenge
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)] font-mono">
                    {currentQuestion?.difficulty}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl text-[var(--text-primary)]">
                    {currentQuestion?.title}
                  </h2>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {currentQuestion?.topics?.map((topic, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-muted)] text-[11px] font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-xs sm:text-sm text-[var(--text-primary)] whitespace-pre-line leading-relaxed font-sans">
                  {currentQuestion?.description}
                </div>

                {/* Constraints */}
                {currentQuestion?.constraints?.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider font-mono">
                      Constraints
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-xs text-[var(--text-secondary)] font-mono">
                      {currentQuestion.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Examples */}
                {currentQuestion?.examples?.length > 0 && (
                  <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider font-mono">
                      Examples
                    </h3>
                    {currentQuestion.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="bg-[var(--surface-page)] border border-[var(--border-subtle)] rounded-[var(--radius-control)] p-3 space-y-1.5 text-xs font-mono"
                      >
                        <div>
                          <span className="text-[var(--text-muted)] font-sans font-semibold">Input: </span>
                          <span className="text-[var(--text-primary)] font-semibold">{ex.input}</span>
                        </div>
                        <div>
                          <span className="text-[var(--text-muted)] font-sans font-semibold">Output: </span>
                          <span className="text-[var(--semantic-correct-text)] font-semibold">{ex.output}</span>
                        </div>
                        {ex.explanation && (
                          <div className="text-[var(--text-secondary)] font-sans text-[11px] pt-1 border-t border-[var(--border-subtle)]">
                            {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Horizontal Draggable Resizer (Left <-> Right) */}
            <div
              onPointerDown={handleHorizontalPointerDown}
              onPointerMove={handleHorizontalPointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              title="Drag left or right to resize"
              className="hidden lg:flex w-2.5 cursor-col-resize items-center justify-center shrink-0 group select-none touch-none"
            >
              <div className="w-1 h-10 rounded-full bg-[var(--border-strong)] group-hover:bg-[var(--brand-orange)] transition-colors" />
            </div>

            {/* Right Panel: Code Workspace & Terminal */}
            <div className="flex-1 min-w-0 h-full min-h-0 flex flex-col">
              <div ref={rightPanelRef} className="bento-card h-full flex flex-col overflow-hidden">
                {/* Editor Toolbar */}
                <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span className="text-xs font-semibold text-[var(--text-secondary)] font-mono">Language:</span>
                    <select
                      value={currentLang}
                      onChange={(e) => handleLanguageSwitch(e.target.value)}
                      aria-label="Programming language"
                      className="bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-medium rounded-md px-2.5 py-1 focus:outline-none focus:border-[var(--brand-forest)] cursor-pointer font-mono"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => handleRunCode()}
                    disabled={runningCode}
                    title="Run against all 15 test cases (or custom input)"
                    className="px-4 py-1.5 rounded-full bg-[var(--brand-forest)] hover:bg-[var(--brand-forest-soft)] text-[var(--brand-cream)] font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {runningCode ? (
                      <div className="w-3.5 h-3.5 border-2 border-[var(--brand-cream)] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Play className="w-3 h-3 fill-current text-[var(--brand-orange)]" aria-hidden="true" />
                    )}
                    <span>{runningCode ? 'Running…' : (runMode === 'custom' ? 'Run Custom' : 'Run Tests')}</span>
                  </button>
                </div>

                {/* Monaco Code Editor (dark frame for IDE clarity) */}
                <div className={`flex-1 min-h-[160px] bg-[#1E1E1E] overflow-hidden ${isResizing ? 'pointer-events-none' : ''}`}>
                  <Editor
                    key={`${currentQId}-${currentLang}`}
                    height="100%"
                    language={monacoLanguage}
                    theme="vs-dark"
                    value={currentAnswer?.code || ''}
                    onChange={handleCodeChange}
                    options={MONACO_OPTIONS}
                  />
                </div>

                {/* Draggable Resizer */}
                <div
                  onPointerDown={handleVerticalPointerDown}
                  onPointerMove={handleVerticalPointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  title="Drag up or down to resize"
                  className="h-2.5 bg-[var(--surface-muted)] border-t border-[var(--border-subtle)] cursor-row-resize flex items-center justify-center shrink-0 transition-colors select-none touch-none group"
                >
                  <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] group-hover:bg-[var(--brand-orange)] transition-colors" />
                </div>

                {/* Test Cases & Custom Input Panel */}
                <div
                  style={{ height: `${testPanelHeight}px` }}
                  className="bg-[var(--surface-page)] shrink-0 overflow-y-auto"
                >
                  {/* Mode Tabs */}
                  <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] sticky top-0 z-10">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setRunMode('testcases')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${runMode === 'testcases'
                            ? 'bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]'
                          }`}
                      >
                        Testcase
                      </button>
                      <button
                        type="button"
                        onClick={() => setRunMode('result')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${runMode === 'result'
                            ? 'bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]'
                          }`}
                      >
                        <span>Test Result</span>
                        {currentRunOutput?.mode === 'testcases' && currentRunOutput?.summary && (
                          <span
                            className={`w-2 h-2 rounded-full ${currentRunOutput.summary.isAllPassed ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRunMode('custom')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${runMode === 'custom'
                            ? 'bg-[var(--brand-forest)] text-[var(--brand-cream)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]'
                          }`}
                      >
                        Custom Input
                      </button>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
                      {runMode === 'custom' ? 'Manual stdin' : 'Sample + Hidden'}
                    </span>
                  </div>

                  {/* Custom Input Mode */}
                  {runMode === 'custom' && (
                    <div className="p-3.5 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-[var(--text-secondary)] font-mono">
                            Custom Input (stdin):
                          </label>
                          <textarea
                            rows={3}
                            value={currentCustomInput}
                            onChange={(e) =>
                              setCustomInputs((prev) => ({ ...prev, [currentQId]: e.target.value }))
                            }
                            placeholder={currentQuestion?.examples?.[0]?.input || 'Enter custom test input...'}
                            className="w-full px-3 py-2 bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-md text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-forest)] resize-y"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-[var(--text-secondary)] font-mono">
                            Expected Output (optional):
                          </label>
                          <textarea
                            rows={3}
                            value={customExpectedOutputs[currentQId] || ''}
                            onChange={(e) =>
                              setCustomExpectedOutputs((prev) => ({ ...prev, [currentQId]: e.target.value }))
                            }
                            placeholder="Optional: compare against expected stdout"
                            className="w-full px-3 py-2 bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-md text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-forest)] resize-y"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Test Cases Mode (Preview) */}
                  {runMode === 'testcases' && (
                    <div className="p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(currentQuestion?.examples || []).slice(0, 3).map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveCaseTab(idx)}
                            className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium border cursor-pointer ${activeCaseTab === idx
                                ? 'bg-white border-slate-300 text-slate-900 shadow-2xs'
                                : 'bg-slate-100 border-transparent text-slate-600 hover:text-slate-900'
                              }`}
                          >
                            Case {idx + 1}
                          </button>
                        ))}
                        <span className="text-[11px] text-slate-500 ml-auto font-mono">
                          Click &ldquo;Run Tests&rdquo; to evaluate all 15 cases
                        </span>
                      </div>
                      {currentQuestion?.examples?.[activeCaseTab] && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
                          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Input</div>
                            <pre className="text-slate-800 whitespace-pre-wrap">{currentQuestion.examples[activeCaseTab].input}</pre>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Expected Output</div>
                            <pre className="text-slate-800 whitespace-pre-wrap">{currentQuestion.examples[activeCaseTab].output}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Test Result Tab Content */}
                  {runMode === 'result' && (!currentRunOutput || currentRunOutput.mode !== 'testcases') && (
                    <div className="p-6 text-center text-xs text-slate-500 font-mono">
                      {currentRunOutput?.error
                        ? currentRunOutput.error
                        : 'Click "Run Tests" to evaluate your code against all test cases.'}
                    </div>
                  )}

                  {runMode === 'result' && currentRunOutput && currentRunOutput.mode === 'testcases' && currentRunOutput.summary && (
                    <div className="p-3.5 space-y-3">
                      {/* Verdict Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-sm font-bold ${currentRunOutput.summary.isAllPassed ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                          >
                            {currentRunOutput.summary.isAllPassed ? 'Accepted' : 'Wrong Answer'}
                          </span>
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 font-semibold">
                            {currentRunOutput.summary.passed} / {currentRunOutput.summary.total} passed
                          </span>
                          {currentRunOutput.summary.hiddenTotal > 0 && (
                            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                              Sample {currentRunOutput.summary.shownPassed}/{currentRunOutput.summary.shownTotal} • Hidden {currentRunOutput.summary.hiddenPassed}/{currentRunOutput.summary.hiddenTotal}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => setRunOutputs((prev) => ({ ...prev, [currentQId]: null }))}
                          title="Clear results"
                          className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(currentRunOutput.results || [])
                            .filter((r) => !r.isHidden)
                            .map((r, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setActiveCaseTab(idx)}
                                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border cursor-pointer flex items-center gap-1.5 ${activeCaseTab === idx
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                  }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${r.success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                Case {idx + 1}
                              </button>
                            ))}
                          {currentRunOutput.summary.hiddenTotal > 0 && (
                            <button
                              type="button"
                              onClick={() => setActiveCaseTab('hidden')}
                              className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border cursor-pointer flex items-center gap-1.5 ${activeCaseTab === 'hidden'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${currentRunOutput.summary.hiddenPassed === currentRunOutput.summary.hiddenTotal
                                    ? 'bg-emerald-500'
                                    : 'bg-rose-500'
                                  }`}
                              />
                              Hidden ({currentRunOutput.summary.hiddenPassed}/{currentRunOutput.summary.hiddenTotal})
                            </button>
                          )}
                        </div>

                        {activeCaseTab === 'hidden' ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {(currentRunOutput.results || [])
                              .filter((r) => r.isHidden)
                              .map((r, i) => (
                                <div
                                  key={i}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center justify-between ${r.success
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-rose-50 border-rose-200 text-rose-800'
                                    }`}
                                >
                                  <span>Hidden #{i + 1}</span>
                                  <span>{r.success ? '✓' : '✗'}</span>
                                </div>
                              ))}
                          </div>
                        ) : (
                          (() => {
                            const shownList = (currentRunOutput.results || []).filter((r) => !r.isHidden);
                            const activeRes = shownList[activeCaseTab] || shownList[0];
                            if (!activeRes) return null;
                            return (
                              <div className="space-y-2 text-xs font-mono">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Input</div>
                                    <pre className="text-slate-800 whitespace-pre-wrap">{activeRes.input}</pre>
                                  </div>
                                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Expected</div>
                                    <pre className="text-slate-800 whitespace-pre-wrap">{activeRes.expected}</pre>
                                  </div>
                                  <div className={`border rounded-lg p-2.5 ${activeRes.success ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Your Output</div>
                                    <pre className={`whitespace-pre-wrap ${activeRes.success ? 'text-emerald-800' : 'text-rose-800'}`}>
                                      {activeRes.actual || '(empty)'}
                                    </pre>
                                  </div>
                                </div>
                                {activeRes.error && !activeRes.success && (
                                  <div className="bg-slate-950 text-rose-400 rounded-lg p-2.5 text-xs">
                                    {activeRes.error}
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        )}
                      </div>
                    </div>
                  )}

                  {/* Run Output: Custom Input or Error */}
                  {currentRunOutput && currentRunOutput.mode !== 'testcases' && (
                    <div className="m-3.5 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 bg-slate-50">
                        <div className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] font-semibold font-mono">
                          <Terminal className="w-3.5 h-3.5 text-[var(--brand-orange)]" aria-hidden="true" />
                          <span>Custom Execution Output</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {currentRunOutput.matched !== null && currentRunOutput.matched !== undefined && (
                            <span
                              className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded border ${currentRunOutput.matched
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                            >
                              {currentRunOutput.matched ? '✓ Matches Expected' : '✗ Output Mismatch'}
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded border ${currentRunOutput.success
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                          >
                            {currentRunOutput.success ? '✓ Exit 0' : '✗ Error / Timeout'}
                          </span>
                          <button
                            onClick={() => setRunOutputs((prev) => ({ ...prev, [currentQId]: null }))}
                            className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="p-3 space-y-2.5 max-h-48 overflow-y-auto bg-slate-950 text-slate-100 font-mono">
                        {currentRunOutput.stdout && (
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1">
                              stdout:
                            </div>
                            <pre className="text-xs text-emerald-300 whitespace-pre-wrap">
                              {currentRunOutput.stdout}
                            </pre>
                          </div>
                        )}
                        {(currentRunOutput.stderr || currentRunOutput.error) && (
                          <div>
                            <div className="text-[10px] text-rose-400 uppercase tracking-wider font-semibold mb-1">
                              stderr / error:
                            </div>
                            <pre className="text-xs text-rose-400 whitespace-pre-wrap">
                              {currentRunOutput.stderr || currentRunOutput.error}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Confirmation Submit Modal */}
      {showSubmitModal && (
        <div role="dialog" aria-modal="true" aria-labelledby="submit-modal-title" className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="submit-modal-title" className="font-display text-2xl text-[var(--text-primary)]">
                Submit assessment?
              </h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                aria-label="Close dialog"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              You have answered <strong className="text-[var(--semantic-correct-text)] font-mono">{answeredCount}</strong> out of{' '}
              <strong className="text-[var(--text-primary)] font-mono">{totalQuestions}</strong> questions. Once submitted, your answers will be evaluated automatically.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs font-semibold cursor-pointer"
              >
                Continue test
              </button>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded-full bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] text-[var(--brand-forest)] text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-[var(--brand-forest)] border-t-transparent rounded-full animate-spin"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Confirm & submit</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
