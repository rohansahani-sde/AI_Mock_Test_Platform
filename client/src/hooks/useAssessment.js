import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';
import { formatAssessmentTitle, formatMode } from '../utils/formatters';

function deriveStatus(test, nowMs) {
  if (!test) return 'not_started';
  if (test.status === 'SUBMITTED') return 'completed';
  if (test.status === 'IN_PROGRESS') {
    if (test.expiresAt && new Date(test.expiresAt).getTime() <= nowMs) {
      return 'expired';
    }
    return 'in_progress';
  }
  return 'not_started';
}

function countDraftAnswers(testId, questions = []) {
  try {
    const raw = localStorage.getItem(`mock_test_draft_${testId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return questions.reduce((count, q) => {
      const ans = parsed[q._id];
      if (!ans) return count;
      if (q.type === 'MCQ') {
        return ans.selectedOption !== null && ans.selectedOption !== undefined
          ? count + 1
          : count;
      }
      return ans.code && ans.code.trim().length > 0 ? count + 1 : count;
    }, 0);
  } catch {
    return 0;
  }
}

export function useAssessment(testId) {
  const [test, setTest] = useState(null);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorStatus, setErrorStatus] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setErrorStatus(null);
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await api.get(`/tests/${testId}`);
        if (!cancelled) {
          setTest(res.data.test);
          setFetchedAt(Date.now());
          setError(null);
          setErrorStatus(null);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const status = err.response?.status || null;
          setErrorStatus(status);
          if (status === 403) {
            setError('You do not have permission to view this assessment.');
          } else if (status === 404) {
            setError('Assessment not found.');
          } else if (!err.response) {
            setError('Unable to reach the server. Check your connection and try again.');
          } else {
            setError(err.response?.data?.message || 'Failed to load assessment details.');
          }
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [testId, reloadNonce]);

  const derived = useMemo(() => {
    if (!test) return null;

    const questions = test.questionIds || [];
    const mcqCount = questions.filter((q) => q.type === 'MCQ').length;
    const dsaCount = questions.filter((q) => q.type === 'DSA').length;
    const totalQuestions = questions.length;
    const mcqPoints = mcqCount * 10;
    const dsaPoints = dsaCount * 20;
    const totalPoints = mcqPoints + dsaPoints;

    const status = deriveStatus(test, fetchedAt);

    let minutesRemaining = test.durationMinutes || 0;
    if (status === 'in_progress' && test.expiresAt) {
      const diffMs = new Date(test.expiresAt).getTime() - fetchedAt;
      minutesRemaining = Math.max(1, Math.ceil(diffMs / 60000));
    }

    const answeredCount = countDraftAnswers(test._id || testId, questions);

    const sections = [];
    if (mcqCount > 0) {
      sections.push({ name: 'MCQ', count: mcqCount, points: mcqPoints });
    }
    if (dsaCount > 0) {
      sections.push({ name: 'DSA', count: dsaCount, points: dsaPoints });
    }

    return {
      id: test._id || testId,
      title: formatAssessmentTitle(test.role, test.difficulty),
      modeLabel: formatMode(test.testType),
      durationMinutes: test.durationMinutes || 0,
      totalQuestions,
      totalPoints,
      hasDsa: dsaCount > 0,
      sections,
      status,
      minutesRemaining,
      answeredCount,
    };
  }, [test, testId, fetchedAt]);

  return {
    assessment: derived,
    loading,
    error,
    errorStatus,
    retry,
  };
}
