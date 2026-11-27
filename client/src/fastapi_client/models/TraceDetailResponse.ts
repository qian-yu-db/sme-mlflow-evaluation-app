/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TraceData } from './TraceData';
/**
 * Response model for individual trace detail.
 */
export type TraceDetailResponse = {
    trace: TraceData;
    related_traces?: Array<TraceData>;
};

