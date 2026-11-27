/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PerformanceSummary } from './PerformanceSummary';
import type { TraceData } from './TraceData';
/**
 * Response model for traces API endpoint.
 */
export type TracesResponse = {
    experiment_id: string;
    summary: PerformanceSummary;
    traces: Array<TraceData>;
};

