/**
 * TypeScript types for MLflow trace data
 */

export interface TraceStep {
  step_id: string;
  name: string;
  step_type: string;
  start_time: string;
  end_time?: string;
  duration_ms?: number;
  status: 'success' | 'warning' | 'error';
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  metadata: Record<string, any>;
  error_message?: string;
}

export interface TraceData {
  trace_id: string;
  experiment_id: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
  overall_score?: number;
  latency_ms?: number;
  total_tokens?: number;
  cost_usd?: number;
  steps: TraceStep[];
  metadata: Record<string, any>;
  tags: Record<string, string>;
}

export interface PerformanceSummary {
  total_traces: number;
  avg_score?: number;
  failure_rate: number;
  success_rate: number;
  avg_latency_ms?: number;
  time_range: string;
  latest_10_indicator: boolean;
  total_cost_usd?: number;
  total_tokens?: number;
}

export interface TracesResponse {
  experiment_id: string;
  summary: PerformanceSummary;
  traces: TraceData[];
}

export interface TraceDetailResponse {
  trace: TraceData;
  related_traces: TraceData[];
}