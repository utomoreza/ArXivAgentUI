import useSWR from 'swr';
import { getDailyDigest } from '../api/digests';
import type { DailyDigestResponse } from '../types/api';

export function useDailyDigest(date: string) {
  return useSWR<DailyDigestResponse>(`/digests/daily/${date}`, () => getDailyDigest(date));
}
