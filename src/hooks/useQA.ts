import { useState } from 'react';
import { postQuestion } from '../api/qa';
import type { QAResponse } from '../types/api';

export function useQA() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function ask(question: string): Promise<QAResponse | null> {
    setIsLoading(true);
    setError(null);
    try {
      const result = await postQuestion(question);
      return result;
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  return { ask, isLoading, error };
}
