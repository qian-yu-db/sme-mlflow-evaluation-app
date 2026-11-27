/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Summary statistics for dashboard performance cards.
 */
export type PerformanceSummary = {
    total_traces: number;
    avg_score?: (number | null);
    failure_rate: number;
    success_rate: number;
    avg_latency_ms?: (number | null);
    time_range: string;
    latest_10_indicator?: boolean;
    total_cost_usd?: (number | null);
    total_tokens?: (number | null);
};

