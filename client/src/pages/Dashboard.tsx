/**
 * Main Dashboard page for MLflow Evaluation App
 */

import React, { useState } from 'react';
import { ExperimentInput } from '../components/ExperimentInput';
import { PerformanceCards } from '../components/PerformanceCards';
import { TracesTable } from '../components/TracesTable';
import { useExperimentTraces } from '../hooks/useTraces';

export const Dashboard: React.FC = () => {
  const [experimentId, setExperimentId] = useState<string>('3032f1db34d7448ea7f4d6af23eabe00');
  const [isLoadingTraces, setIsLoadingTraces] = useState<boolean>(false);

  // Only fetch traces when user explicitly loads them
  const { 
    data: tracesData, 
    isLoading, 
    error, 
    refetch 
  } = useExperimentTraces(experimentId, isLoadingTraces);

  const handleDownloadTraces = async () => {
    setIsLoadingTraces(true);
    await refetch();
  };

  const handleExperimentChange = (newExperimentId: string) => {
    setExperimentId(newExperimentId);
    setIsLoadingTraces(false); // Reset loading state when experiment changes
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            SME MLflow Evaluation Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Analyze MLflow experiment traces and performance metrics
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Experiment Input Section */}
        <div className="mb-8">
          <ExperimentInput
            experimentId={experimentId}
            onExperimentChange={handleExperimentChange}
            onDownloadTraces={handleDownloadTraces}
            isLoading={isLoading}
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error Loading Traces</h3>
                <p className="mt-1 text-sm text-red-700">
                  {error instanceof Error ? error.message : 'An unexpected error occurred'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Content */}
        {tracesData && (
          <>
            {/* Performance Summary Cards */}
            <div className="mb-8">
              <PerformanceCards summary={tracesData.summary} />
            </div>

            {/* Traces Table */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Traces Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {tracesData.summary.latest_10_indicator && 'Showing latest 10 traces'}
                </p>
              </div>
              <TracesTable 
                traces={tracesData.traces} 
                experimentId={experimentId}
              />
            </div>
          </>
        )}

        {/* Empty State */}
        {!tracesData && !isLoading && !error && (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No traces loaded</h3>
            <p className="mt-1 text-sm text-gray-500">
              Enter an experiment ID and click "Download Traces" to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};