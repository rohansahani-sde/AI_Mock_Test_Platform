import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export function useStartAssessment(testId) {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');
  const inFlightRef = useRef(false);

  const startOrResume = useCallback(
    async (status) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setStarting(true);
      setStartError('');

      try {
        if (status === 'not_started') {
          await api.post(`/tests/${testId}/start`);
        }
        inFlightRef.current = false;
        navigate(`/test/${testId}/session`, { replace: true });
      } catch (err) {
        inFlightRef.current = false;
        setStarting(false);
        if (!err.response) {
          setStartError('Network error while starting the assessment. Please try again.');
        } else {
          setStartError(
            err.response?.data?.message || 'Unable to start the assessment. Please retry.'
          );
        }
      }
    },
    [testId, navigate]
  );

  return {
    starting,
    startError,
    startOrResume,
  };
}
