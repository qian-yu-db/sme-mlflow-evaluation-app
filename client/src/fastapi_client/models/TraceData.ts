/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TraceStep } from './TraceStep';
/**
 * Complete trace information for dashboard display.
 */
export type TraceData = {
    trace_id: string;
    experiment_id: string;
    timestamp: string;
    status?: 'success' | 'warning' | 'error';
    overall_score?: (number | null);
    latency_ms?: (number | null);
    total_tokens?: (number | null);
    cost_usd?: (number | null);
    steps?: Array<TraceStep>;
    metadata?: Record<string, any>;
    tags?: Record<string, string>;
};

