import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const GENERATION_TIMEOUT_MS = 60000;

function categorizeError(err) {
  if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
    return null;
  }
  if (err?.code === 'ECONNABORTED' || err?.message?.toLowerCase().includes('timeout')) {
    return 'Generation timed out after 60s. Please retry.';
  }
  if (!err?.response) {
    return 'Network error while reaching the server. Check your connection and retry.';
  }
  return (
    err.response?.data?.message ||
    'Assessment generation failed on the server. Please retry.'
  );
}

export function useGenerateAssessment() {
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (!generating) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [generating]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
    setGenerating(false);
    setElapsedSeconds(0);
  }, []);

  const generate = useCallback(
    async ({ role, difficulty, testType }) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setError('');
      setElapsedSeconds(0);
      setGenerating(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await api.post(
          '/tests/generate',
          {
            role,
            difficulty,
            type: testType,
          },
          {
            signal: controller.signal,
            timeout: GENERATION_TIMEOUT_MS,
          }
        );

        const testId = res.data?.test?.id;
        if (!testId) {
          throw new Error('Missing test ID in response');
        }
        inFlightRef.current = false;
        abortControllerRef.current = null;
        navigate(`/test/${testId}`, { replace: true });
      } catch (err) {
        inFlightRef.current = false;
        abortControllerRef.current = null;
        setGenerating(false);
        const message = categorizeError(err);
        if (message) {
          setError(message);
        }
      }
    },
    [navigate]
  );

  return {
    generating,
    error,
    elapsedSeconds,
    generate,
    cancel,
    clearError: () => setError(''),
  };
}
