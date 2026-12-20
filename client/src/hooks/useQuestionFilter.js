import { useState, useMemo, useCallback } from 'react';

export function useQuestionFilter(questions = [], hasDsa = false) {
  const [userStatusFilter, setUserStatusFilter] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [expandedMap, setExpandedMap] = useState({});

  const hasIncorrect = useMemo(
    () => questions.some((q) => q.status === 'incorrect'),
    [questions]
  );

  const statusFilter = userStatusFilter ?? (hasIncorrect ? 'incorrect' : 'all');

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (statusFilter !== 'all' && q.status !== statusFilter) return false;
      if (hasDsa && typeFilter !== 'all' && q.type.toLowerCase() !== typeFilter) return false;
      return true;
    });
  }, [questions, statusFilter, typeFilter, hasDsa]);

  const resolvedExpandedMap = useMemo(() => {
    const map = {};
    questions.forEach((q) => {
      const key = q.id || q.index;
      map[key] = expandedMap[key] !== undefined ? expandedMap[key] : q.status !== 'correct';
    });
    return map;
  }, [questions, expandedMap]);

  const toggleExplanation = useCallback(
    (key) => {
      setExpandedMap((prev) => {
        const current = prev[key] !== undefined ? prev[key] : resolvedExpandedMap[key];
        return { ...prev, [key]: !current };
      });
    },
    [resolvedExpandedMap]
  );

  const allExpanded = useMemo(() => {
    if (filteredQuestions.length === 0) return false;
    return filteredQuestions.every((q) => Boolean(resolvedExpandedMap[q.id || q.index]));
  }, [filteredQuestions, resolvedExpandedMap]);

  const toggleExpandAll = useCallback(() => {
    const nextState = !allExpanded;
    setExpandedMap((prev) => {
      const updated = { ...prev };
      filteredQuestions.forEach((q) => {
        updated[q.id || q.index] = nextState;
      });
      return updated;
    });
  }, [allExpanded, filteredQuestions]);

  return {
    statusFilter,
    setStatusFilter: setUserStatusFilter,
    typeFilter,
    setTypeFilter,
    filteredQuestions,
    expandedMap: resolvedExpandedMap,
    toggleExplanation,
    allExpanded,
    toggleExpandAll,
  };
}
