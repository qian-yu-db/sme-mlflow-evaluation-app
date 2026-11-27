/**
 * Traces table component with sorting and filtering
 */

import React, { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  createColumnHelper,
  flexRender,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { TraceData } from '../types/traces';

interface TracesTableProps {
  traces: TraceData[];
  experimentId: string;
}

const columnHelper = createColumnHelper<TraceData>();

export const TracesTable: React.FC<TracesTableProps> = ({ traces }) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'timestamp', desc: true } // Default: newest first
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedTrace, setSelectedTrace] = useState<TraceData | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Success</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warning</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Error</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return '🟢';
      case 'warning':
        return '🟡';
      case 'error':
        return '🔴';
      default:
        return '⚪';
    }
  };

  const formatScore = (score?: number) => {
    if (score === undefined || score === null) return 'N/A';
    return (score * 100).toFixed(1) + '%';
  };

  const formatLatency = (latency?: number) => {
    if (latency === undefined || latency === null) return 'N/A';
    return latency.toFixed(0) + 'ms';
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('status', {
        header: '',
        cell: (info) => (
          <span className="text-lg">{getStatusIcon(info.getValue())}</span>
        ),
        enableSorting: false,
        size: 40,
      }),
      columnHelper.accessor('trace_id', {
        header: 'Trace ID',
        cell: (info) => (
          <div className="font-mono text-sm text-blue-600 truncate max-w-32">
            {info.getValue()}
          </div>
        ),
        size: 120,
      }),
      columnHelper.accessor('timestamp', {
        header: 'Timestamp',
        cell: (info) => (
          <div className="text-sm">
            {format(new Date(info.getValue()), 'MMM dd, HH:mm:ss')}
          </div>
        ),
        sortingFn: (rowA, rowB) => {
          return new Date(rowA.getValue('timestamp')).getTime() - 
                 new Date(rowB.getValue('timestamp')).getTime();
        },
        size: 130,
      }),
      columnHelper.accessor('overall_score', {
        header: 'Score',
        cell: (info) => {
          const score = info.getValue();
          const scoreStr = formatScore(score);
          const colorClass = score === undefined || score === null ? 'text-gray-500' :
                            score >= 0.8 ? 'text-green-600' :
                            score >= 0.6 ? 'text-yellow-600' : 'text-red-600';
          return (
            <div className={`font-semibold ${colorClass}`}>
              {scoreStr}
            </div>
          );
        },
        sortingFn: (rowA, rowB) => {
          const a = Number(rowA.getValue('overall_score')) || 0;
          const b = Number(rowB.getValue('overall_score')) || 0;
          return a - b;
        },
        size: 80,
      }),
      columnHelper.accessor('latency_ms', {
        header: 'Latency',
        cell: (info) => {
          const latency = info.getValue();
          const latencyStr = formatLatency(latency);
          const colorClass = latency === undefined || latency === null ? 'text-gray-500' :
                            latency <= 500 ? 'text-green-600' :
                            latency <= 1000 ? 'text-yellow-600' : 'text-red-600';
          return (
            <div className={`${colorClass}`}>
              {latencyStr}
            </div>
          );
        },
        size: 80,
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        id: 'status_badge',
        cell: (info) => getStatusBadge(info.getValue()),
        size: 90,
      }),
      columnHelper.accessor('total_tokens', {
        header: 'Tokens',
        cell: (info) => {
          const tokens = info.getValue();
          return tokens ? tokens.toLocaleString() : 'N/A';
        },
        size: 80,
      }),
      columnHelper.accessor('cost_usd', {
        header: 'Cost',
        cell: (info) => {
          const cost = info.getValue();
          return cost ? `$${cost.toFixed(4)}` : 'N/A';
        },
        size: 80,
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedTrace(info.row.original)}
            className="text-xs"
          >
            View Details
          </Button>
        ),
        size: 100,
      }),
    ],
    []
  );

  const table = useReactTable({
    data: traces,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  // Filter functions
  const filterByStatus = (status: string) => {
    if (status === 'all') {
      setColumnFilters([]);
    } else {
      setColumnFilters([{ id: 'status', value: status }]);
    }
  };

  const currentStatusFilter = columnFilters.find(f => f.id === 'status');

  return (
    <div className="space-y-4">
      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={!currentStatusFilter ? "default" : "outline"}
            size="sm"
            onClick={() => filterByStatus('all')}
          >
            All Traces
          </Button>
          <Button
            variant={currentStatusFilter?.value === 'error' ? "destructive" : "outline"}
            size="sm"
            onClick={() => filterByStatus('error')}
          >
            🔴 Poor Performance
          </Button>
          <Button
            variant={currentStatusFilter?.value === 'warning' ? "default" : "outline"}
            size="sm"
            onClick={() => filterByStatus('warning')}
          >
            🟡 Warnings
          </Button>
          <Button
            variant={currentStatusFilter?.value === 'success' ? "default" : "outline"}
            size="sm"
            onClick={() => filterByStatus('success')}
          >
            🟢 Success
          </Button>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Search traces..."
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="max-w-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={`flex items-center gap-2 ${
                            header.column.getCanSort() ? 'cursor-pointer select-none hover:text-gray-700' : ''
                          }`}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            <span className="text-gray-400">
                              {{
                                asc: '↑',
                                desc: '↓',
                              }[header.column.getIsSorted() as string] ?? '↕'}
                            </span>
                          )}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedTrace(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 py-3 whitespace-nowrap text-sm"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results summary */}
      <div className="text-sm text-gray-500">
        Showing {table.getRowModel().rows.length} of {traces.length} traces
      </div>

      {/* Simple trace detail modal (placeholder) */}
      {selectedTrace && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Trace Details</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedTrace(null)}
              >
                ✕
              </Button>
            </div>
            <div className="space-y-3">
              <div><strong>Trace ID:</strong> {selectedTrace.trace_id}</div>
              <div><strong>Status:</strong> {getStatusBadge(selectedTrace.status)}</div>
              <div><strong>Score:</strong> {formatScore(selectedTrace.overall_score)}</div>
              <div><strong>Latency:</strong> {formatLatency(selectedTrace.latency_ms)}</div>
              <div><strong>Steps:</strong> {selectedTrace.steps.length}</div>
              <div><strong>Timestamp:</strong> {format(new Date(selectedTrace.timestamp), 'PPpp')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};