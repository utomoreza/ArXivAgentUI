import useSWR from 'swr';
import { getWeeklyDigest } from '../api/digests';
import type { WeeklyDigestResponse } from '../types/api';

export function useWeeklyDigest(weekStart: string) {
  return useSWR<WeeklyDigestResponse>(`/digests/weekly/${weekStart}`, () => getWeeklyDigest(weekStart));
}
