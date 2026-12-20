import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';
import {
  formatAssessmentTitle,
  formatDifficulty,
  formatMode,
  resolveAssessmentStatus,
  getMinutesRemaining,
} from '../utils/formatters';

export function useDashboardData() {
  const [rawTests, setRawTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refetch = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await api.get('/tests/my-tests');
        if (!cancelled) {
          setRawTests(res.data.tests || []);
          setError(null);
          setLastUpdated(new Date());
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load assessments.');
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  // Refetch on window focus
  useEffect(() => {
    const onFocus = () => {
      setReloadNonce((n) => n + 1);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const deleteAssessment = useCallback(async (assessmentId) => {
    await api.delete(`/tests/${assessmentId}`);
    setRawTests((prev) => prev.filter((item) => item.id !== assessmentId));
    setReloadNonce((n) => n + 1);
  }, []);

  const assessments = useMemo(() => {
    return rawTests.map((t) => {
      const normalizedStatus = resolveAssessmentStatus(t);
      return {
        ...t,
        displayTitle: formatAssessmentTitle(t.role, t.difficulty),
        difficultyLabel: formatDifficulty(t.difficulty),
        modeLabel: formatMode(t.testType),
        normalizedStatus,
      };
    });
  }, [rawTests]);

  const evaluatedAssessments = useMemo(() => {
    return assessments.filter(
      (a) => a.normalizedStatus === 'completed' && a.percentage !== null && a.percentage !== undefined
    );
  }, [assessments]);

  const stats = useMemo(() => {
    const totalCount = assessments.length;
    const evaluatedCount = evaluatedAssessments.length;

    const avgScore =
      evaluatedCount > 0
        ? Math.round(
            evaluatedAssessments.reduce((sum, a) => sum + (a.percentage || 0), 0) / evaluatedCount
          )
        : null;

    const bestScore =
      evaluatedCount > 0
        ? Math.max(...evaluatedAssessments.map((a) => a.percentage || 0))
        : null;

    let avgDelta = null;
    if (evaluatedCount >= 4) {
      const recent3 = evaluatedAssessments.slice(0, 3);
      const prev3 = evaluatedAssessments.slice(3, 6);
      if (prev3.length > 0) {
        const recentAvg =
          recent3.reduce((s, a) => s + (a.percentage || 0), 0) / recent3.length;
        const prevAvg =
          prev3.reduce((s, a) => s + (a.percentage || 0), 0) / prev3.length;
        avgDelta = Math.round(recentAvg - prevAvg);
      }
    }

    const lastAttemptDate = assessments[0]?.createdAt || null;
    const trendPoints = [...evaluatedAssessments]
      .slice(0, 10)
      .reverse()
      .map((a) => ({
        id: a.id,
        label: a.displayTitle,
        percentage: a.percentage ?? 0,
        date: a.submittedAt || a.createdAt,
      }));

    return {
      totalCount,
      evaluatedCount,
      avgScore,
      bestScore,
      avgDelta,
      lastAttemptDate,
      trendPoints,
    };
  }, [assessments, evaluatedAssessments]);

  const resumeAttempt = useMemo(() => {
    const pending = assessments.find((a) => a.normalizedStatus === 'in_progress');
    if (!pending) return null;
    return {
      ...pending,
      minutesLeft: getMinutesRemaining(pending),
    };
  }, [assessments]);

  const topicBreakdown = useMemo(() => {
    if (evaluatedAssessments.length < 3) return [];
    const map = {};
    evaluatedAssessments.forEach((a) => {
      if (!a.topicStats) return;
      Object.entries(a.topicStats).forEach(([topic, vals]) => {
        if (!map[topic]) map[topic] = { topic, total: 0, correct: 0 };
        map[topic].total += vals.total || 0;
        map[topic].correct += vals.correct || 0;
      });
    });

    return Object.values(map)
      .filter((t) => t.total > 0)
      .map((t) => ({
        ...t,
        accuracy: Math.round((t.correct / t.total) * 100),
      }))
      .sort((a, b) => b.accuracy - a.accuracy || b.total - a.total)
      .slice(0, 6);
  }, [evaluatedAssessments]);

  return {
    assessments,
    stats,
    resumeAttempt,
    topicBreakdown,
    loading,
    error,
    lastUpdated,
    retry: () => {
      setLoading(true);
      setError(null);
      refetch();
    },
    deleteAssessment,
  };
}
