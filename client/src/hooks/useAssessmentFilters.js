import { useState, useMemo, useCallback } from 'react';

const PAGE_SIZE = 10;

export function useAssessmentFilters(assessments = []) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [page, setPage] = useState(1);

  const roles = useMemo(() => {
    const set = new Set();
    assessments.forEach((a) => {
      if (a.role) set.add(a.role);
    });
    return Array.from(set).sort();
  }, [assessments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = assessments.filter((item) => {
      if (roleFilter !== 'all' && item.role !== roleFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'all' && item.normalizedStatus !== statusFilter) return false;
      if (q) {
        const hay = `${item.displayTitle} ${item.role} ${item.modeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date_asc') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === 'score_desc') {
        return (b.percentage ?? -1) - (a.percentage ?? -1);
      }
      if (sortBy === 'score_asc') {
        return (a.percentage ?? 999) - (b.percentage ?? 999);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [assessments, search, roleFilter, difficultyFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const updateFilter = useCallback((setter) => (val) => {
    setter(val);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setRoleFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setSortBy('date_desc');
    setPage(1);
  }, []);

  const hasActiveFilters =
    search.trim() !== '' ||
    roleFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all';

  return {
    search,
    setSearch: updateFilter(setSearch),
    roleFilter,
    setRoleFilter: updateFilter(setRoleFilter),
    difficultyFilter,
    setDifficultyFilter: updateFilter(setDifficultyFilter),
    statusFilter,
    setStatusFilter: updateFilter(setStatusFilter),
    sortBy,
    setSortBy: updateFilter(setSortBy),
    roles,
    filtered,
    paginated,
    page: safePage,
    totalPages,
    setPage,
    resetFilters,
    hasActiveFilters,
  };
}
