import { useCallback, useState } from 'react';
import { api, friendlyError } from '../api.js';

/** Wraps POST /review with loading/error state. */
export function useReview() {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runReview = useCallback(async ({ language, sourceCode, enabledRules }) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.review({ language, sourceCode, enabledRules });
      setReview(data);
      return data;
    } catch (err) {
      setError(friendlyError(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { review, setReview, loading, error, setError, runReview };
}
