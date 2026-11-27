/**
 * React Query hooks for MLflow traces data
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TracesResponse, TraceDetailResponse } from '../types/traces';

const API_BASE = '/api/traces';

/**
 * Fetch traces for an experiment
 */
export const useExperimentTraces = (experimentId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['traces', experimentId],
    queryFn: async (): Promise<TracesResponse> => {
      const response = await fetch(`${API_BASE}/${experimentId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch traces: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: enabled && !!experimentId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

/**
 * Fetch detailed information for a specific trace
 */
export const useTraceDetail = (experimentId: string, traceId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['trace-detail', experimentId, traceId],
    queryFn: async (): Promise<TraceDetailResponse> => {
      const response = await fetch(`${API_BASE}/${experimentId}/${traceId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch trace detail: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: enabled && !!experimentId && !!traceId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
  });
};

/**
 * Refresh cache for an experiment
 */
export const useRefreshExperimentCache = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (experimentId: string) => {
      const response = await fetch(`${API_BASE}/${experimentId}/refresh`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`Failed to refresh cache: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: (_, experimentId) => {
      // Invalidate and refetch traces for this experiment
      queryClient.invalidateQueries({ queryKey: ['traces', experimentId] });
    },
  });
};