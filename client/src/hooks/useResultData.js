import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/api';

function getQuestionStatus(question) {
  const ans = question?.userAnswer || {};
  if (question?.type === 'MCQ') {
    if (ans.selectedOption === null || ans.selectedOption === undefined) {
      return 'unattempted';
    }
    return ans.isCorrect ? 'correct' : 'incorrect';
  }
  if (!ans.code || !ans.code.trim()) {
    return 'unattempted';
  }
  return ans.isCorrect ? 'correct' : 'incorrect';
}

export function useResultData(testId) {
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportedIds, setReportedIds] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timerId = null;

    const load = async (attempt = 0) => {
      try {
        const res = await api.get(`/tests/${testId}/result`);
        if (!cancelled) {
          setResultData(res.data.result);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled && err.response?.status === 404 && attempt < 20) {
          timerId = setTimeout(() => load(attempt + 1), 1500);
          return;
        }
        if (!cancelled) {
          setError(err.response?.data?.message || 'Unable to load assessment result.');
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [testId, reloadKey]);

  const submitQuestionReport = useCallback(
    async (questionId, note) => {
      await api.post(`/tests/${testId}/report-question`, {
        questionId,
        note,
      });
      setReportedIds((prev) => ({ ...prev, [questionId]: true }));
    },
    [testId]
  );

  const enriched = useMemo(() => {
    if (!resultData) return null;

    const { test, attempt, questions = [] } = resultData;
    const normalizedQuestions = questions.map((q, idx) => ({
      ...q,
      index: idx,
      status: getQuestionStatus(q),
      maxPoints: q.type === 'DSA' ? 20 : 10,
      earnedPoints: q.userAnswer?.points ?? 0,
    }));

    const mcqQuestions = normalizedQuestions.filter((q) => q.type === 'MCQ');
    const dsaQuestions = normalizedQuestions.filter((q) => q.type === 'DSA');
    const correctCount = normalizedQuestions.filter((q) => q.status === 'correct').length;
    const incorrectCount = normalizedQuestions.filter((q) => q.status === 'incorrect').length;
    const unattemptedCount = normalizedQuestions.filter((q) => q.status === 'unattempted').length;

    // Time taken calculation
    let timeTakenMinutes = test.durationMinutes || 0;
    if (attempt?.startedAt && attempt?.submittedAt) {
      const diffMs = new Date(attempt.submittedAt) - new Date(attempt.startedAt);
      if (diffMs > 0) {
        timeTakenMinutes = Math.max(1, Math.round(diffMs / 60000));
      }
    }
    const avgMinutesPerQuestion =
      normalizedQuestions.length > 0
        ? (timeTakenMinutes / normalizedQuestions.length).toFixed(1)
        : '0.0';

    // Topic breakdown
    const topicMap = {};
    normalizedQuestions.forEach((q) => {
      const topicsList = q.topics && q.topics.length > 0 ? q.topics : ['General'];
      topicsList.forEach((t) => {
        if (!topicMap[t]) {
          topicMap[t] = { topic: t, total: 0, correct: 0 };
        }
        topicMap[t].total += 1;
        if (q.status === 'correct') topicMap[t].correct += 1;
      });
    });

    const topicBreakdown = Object.values(topicMap)
      .map((item) => ({
        ...item,
        accuracy: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

    const weakestTopic =
      topicBreakdown.length > 0 && topicBreakdown[0].accuracy < 100
        ? topicBreakdown[0]
        : null;

    return {
      test,
      attempt,
      questions: normalizedQuestions,
      mcqQuestions,
      dsaQuestions,
      hasDsa: dsaQuestions.length > 0,
      stats: {
        totalCount: normalizedQuestions.length,
        correctCount,
        incorrectCount,
        unattemptedCount,
        mcqCorrect: mcqQuestions.filter((q) => q.status === 'correct').length,
        dsaCorrect: dsaQuestions.filter((q) => q.status === 'correct').length,
        timeTakenMinutes,
        avgMinutesPerQuestion,
        topicCount: topicBreakdown.length,
      },
      topicBreakdown,
      weakestTopic,
    };
  }, [resultData]);

  return {
    data: enriched,
    loading,
    error,
    retry,
    reportedIds,
    submitQuestionReport,
  };
}
