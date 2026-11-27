/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TraceDetailResponse } from '../models/TraceDetailResponse';
import type { TracesResponse } from '../models/TracesResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class TracesService {
    /**
     * Health Check
     * Health check endpoint for traces service.
     * @returns any Successful Response
     * @throws ApiError
     */
    public static healthCheckApiTracesHealthGet(): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/traces/health',
        });
    }
    /**
     * Get Experiment Traces
     * Get latest 10 traces for the specified experiment ID.
     *
     * Args:
     * experiment_id: MLflow experiment ID
     *
     * Returns:
     * TracesResponse containing traces and performance summary
     *
     * Raises:
     * HTTPException: If experiment not found or error fetching traces
     * @param experimentId
     * @returns TracesResponse Successful Response
     * @throws ApiError
     */
    public static getExperimentTracesApiTracesExperimentIdGet(
        experimentId: string,
    ): CancelablePromise<TracesResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/traces/{experiment_id}',
            path: {
                'experiment_id': experimentId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Trace Detail
     * Get detailed information for a specific trace.
     *
     * Args:
     * experiment_id: MLflow experiment ID
     * trace_id: Specific trace ID
     *
     * Returns:
     * TraceDetailResponse with detailed trace information
     *
     * Raises:
     * HTTPException: If trace not found or error fetching detail
     * @param experimentId
     * @param traceId
     * @returns TraceDetailResponse Successful Response
     * @throws ApiError
     */
    public static getTraceDetailApiTracesExperimentIdTraceIdGet(
        experimentId: string,
        traceId: string,
    ): CancelablePromise<TraceDetailResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/traces/{experiment_id}/{trace_id}',
            path: {
                'experiment_id': experimentId,
                'trace_id': traceId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Refresh Experiment Cache
     * Refresh cache for the specified experiment.
     *
     * Args:
     * experiment_id: MLflow experiment ID to refresh
     *
     * Returns:
     * Success message
     * @param experimentId
     * @returns any Successful Response
     * @throws ApiError
     */
    public static refreshExperimentCacheApiTracesExperimentIdRefreshPost(
        experimentId: string,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/traces/{experiment_id}/refresh',
            path: {
                'experiment_id': experimentId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
