import { fetchApi } from './client';
import type { DailyDigestResponse, WeeklyDigestResponse } from '../types/api';

export function getDailyDigest(date: string): Promise<DailyDigestResponse> {
  return fetchApi<DailyDigestResponse>(`/digests/daily/${date}`);
}

export function getWeeklyDigest(weekStart: string): Promise<WeeklyDigestResponse> {
  return fetchApi<WeeklyDigestResponse>(`/digests/weekly/${weekStart}`);
}
