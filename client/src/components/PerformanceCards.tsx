/**
 * Performance summary cards component
 */

import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { PerformanceSummary } from '../types/traces';

interface PerformanceCardsProps {
  summary: PerformanceSummary;
}

export const PerformanceCards: React.FC<PerformanceCardsProps> = ({ summary }) => {
  const formatScore = (score?: number) => {
    if (score === undefined || score === null) return 'N/A';
    return (score * 100).toFixed(1) + '%';
  };

  const formatLatency = (latency?: number) => {
    if (latency === undefined || latency === null) return 'N/A';
    return latency.toFixed(0) + 'ms';
  };

  const formatCost = (cost?: number) => {
    if (cost === undefined || cost === null) return 'N/A';
    return '$' + cost.toFixed(4);
  };

  const formatTokens = (tokens?: number) => {
    if (tokens === undefined || tokens === null) return 'N/A';
    return tokens.toLocaleString();
  };

  const getScoreColor = (score?: number) => {
    if (score === undefined || score === null) return 'text-gray-600';
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getLatencyColor = (latency?: number) => {
    if (latency === undefined || latency === null) return 'text-gray-600';
    if (latency <= 500) return 'text-green-600';
    if (latency <= 1000) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Traces */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Traces</p>
            <p className="text-3xl font-bold text-gray-900">{summary.total_traces}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-full">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
        </div>
        {summary.latest_10_indicator && (
          <Badge variant="outline" className="mt-2 text-xs">
            Latest 10 traces
          </Badge>
        )}
      </Card>

      {/* Average Score */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Average Score</p>
            <p className={`text-3xl font-bold ${getScoreColor(summary.avg_score)}`}>
              {formatScore(summary.avg_score)}
            </p>
          </div>
          <div className="p-3 bg-green-50 rounded-full">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          <Badge variant="secondary" className="text-xs">
            Success: {(summary.success_rate * 100).toFixed(0)}%
          </Badge>
          <Badge variant="destructive" className="text-xs">
            Failures: {(summary.failure_rate * 100).toFixed(0)}%
          </Badge>
        </div>
      </Card>

      {/* Average Latency */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Average Latency</p>
            <p className={`text-3xl font-bold ${getLatencyColor(summary.avg_latency_ms)}`}>
              {formatLatency(summary.avg_latency_ms)}
            </p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-full">
            <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Response time performance
        </p>
      </Card>

      {/* Cost & Tokens */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Cost</p>
            <p className="text-2xl font-bold text-gray-900">{formatCost(summary.total_cost_usd)}</p>
            <p className="text-sm text-gray-500 mt-1">
              {formatTokens(summary.total_tokens)} tokens
            </p>
          </div>
          <div className="p-3 bg-purple-50 rounded-full">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        </div>
      </Card>

      {/* Time Range Info */}
      <Card className="p-4 md:col-span-2 lg:col-span-4 bg-gray-50">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Time Range:</span> {summary.time_range}
          </p>
        </div>
      </Card>
    </div>
  );
};