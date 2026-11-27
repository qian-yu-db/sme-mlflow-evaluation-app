/**
 * Experiment ID input form component
 */

import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';

interface ExperimentInputProps {
  experimentId: string;
  onExperimentChange: (experimentId: string) => void;
  onDownloadTraces: () => void;
  isLoading: boolean;
}

export const ExperimentInput: React.FC<ExperimentInputProps> = ({
  experimentId,
  onExperimentChange,
  onDownloadTraces,
  isLoading,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDownloadTraces();
  };

  return (
    <Card className="p-6 bg-white shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Experiment Configuration
        </h2>
        <p className="text-sm text-gray-600">
          Enter an MLflow experiment ID to analyze traces and performance metrics.
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label htmlFor="experiment-id" className="block text-sm font-medium text-gray-700 mb-2">
              Experiment ID
            </label>
            <Input
              id="experiment-id"
              type="text"
              value={experimentId}
              onChange={(e) => onExperimentChange(e.target.value)}
              placeholder="e.g., 3032f1db34d7448ea7f4d6af23eabe00"
              className="w-full"
              disabled={isLoading}
            />
            <p className="mt-1 text-xs text-gray-500">
              Use "demo" for sample data or enter a valid MLflow experiment ID
            </p>
          </div>
          
          <Button
            type="submit"
            disabled={!experimentId.trim() || isLoading}
            className="px-6 py-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading...
              </>
            ) : (
              'Download Traces'
            )}
          </Button>
        </div>
      </form>
      
      {/* Quick Actions */}
      <div className="mt-4 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onExperimentChange('demo')}
          disabled={isLoading}
          className="text-sm"
        >
          Use Demo Data
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onExperimentChange('3032f1db34d7448ea7f4d6af23eabe00')}
          disabled={isLoading}
          className="text-sm"
        >
          Use Default ID
        </Button>
      </div>
    </Card>
  );
};