import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ROLES,
  DIFFICULTIES,
  TEST_TYPES,
  DEFAULT_DIFFICULTY,
  DEFAULT_TEST_TYPE,
} from '../config/assessmentConfig';

const VALID_ROLE_IDS = new Set(ROLES.map((r) => r.id));
const VALID_DIFFICULTY_IDS = new Set(DIFFICULTIES.map((d) => d.id));
const VALID_TYPE_IDS = new Set(TEST_TYPES.map((t) => t.id));

export function useAssessmentConfig() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawRole = searchParams.get('role') || '';
  const rawDifficulty = searchParams.get('difficulty') || '';
  const rawType = searchParams.get('type') || searchParams.get('testType') || '';

  const role = VALID_ROLE_IDS.has(rawRole) ? rawRole : '';
  const difficulty = VALID_DIFFICULTY_IDS.has(rawDifficulty)
    ? rawDifficulty
    : DEFAULT_DIFFICULTY;
  const testType = VALID_TYPE_IDS.has(rawType)
    ? rawType
    : DEFAULT_TEST_TYPE;

  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
          if (key === 'type') {
            next.delete('testType');
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setRole = useCallback((val) => updateParam('role', val), [updateParam]);
  const setDifficulty = useCallback((val) => updateParam('difficulty', val), [updateParam]);
  const setTestType = useCallback((val) => updateParam('type', val), [updateParam]);

  const selectedRole = useMemo(
    () => ROLES.find((r) => r.id === role) || null,
    [role]
  );
  const selectedDifficulty = useMemo(
    () => DIFFICULTIES.find((d) => d.id === difficulty) || null,
    [difficulty]
  );
  const selectedTestType = useMemo(
    () => TEST_TYPES.find((t) => t.id === testType) || null,
    [testType]
  );

  const missingHint = useMemo(() => {
    if (!selectedRole) return 'Select a role';
    if (!selectedDifficulty) return 'Select a difficulty';
    if (!selectedTestType) return 'Select a test type';
    return '';
  }, [selectedRole, selectedDifficulty, selectedTestType]);

  const isValid = Boolean(selectedRole && selectedDifficulty && selectedTestType);

  return {
    role,
    difficulty,
    testType,
    setRole,
    setDifficulty,
    setTestType,
    selectedRole,
    selectedDifficulty,
    selectedTestType,
    missingHint,
    isValid,
  };
}
