import { fetchApi } from './client';
import type { QAResponse } from '../types/api';

export function postQuestion(question: string): Promise<QAResponse> {
  return fetchApi<QAResponse>('/qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
}
