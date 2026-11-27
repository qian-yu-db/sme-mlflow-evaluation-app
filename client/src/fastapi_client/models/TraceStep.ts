/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Individual step within a trace.
 */
export type TraceStep = {
    step_id: string;
    name: string;
    step_type: string;
    start_time: string;
    end_time?: (string | null);
    duration_ms?: (number | null);
    status?: 'success' | 'warning' | 'error';
    inputs?: Record<string, any>;
    outputs?: Record<string, any>;
    metadata?: Record<string, any>;
    error_message?: (string | null);
};

