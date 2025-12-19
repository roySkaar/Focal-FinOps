'use client';

import { Card, Title, Text, Badge } from '@tremor/react';
import { 
  ChevronDownIcon, 
  ChevronUpIcon,
  DocumentTextIcon,
  CalendarIcon,
  TableCellsIcon,
  CloudIcon
} from '@heroicons/react/24/outline';
import { useState, useEffect } from 'react';

interface FileDetailsProps {
  tableInfo: { 
    rowCount: number; 
    columnCount: number;
    columns?: { name: string; type: string }[];
    preview?: any[];
  } | null;
  fileName?: string;
}

export default function FileDetails({ tableInfo, fileName }: FileDetailsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<string>('');

  useEffect(() => {
    const date = new Date();
    setLastRefresh(
      date.toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    );
  }, [tableInfo]);

  // Show a placeholder when no data is loaded
  if (!tableInfo) {
    return (
      <Card className="mb-6">
        <div className="flex items-center gap-3">
          <DocumentTextIcon className="w-6 h-6 text-gray-600" />
          <div>
            <Title className="text-gray-400 text-lg">No File Loaded</Title>
            <Text className="text-gray-500 text-sm mt-1">
              Upload a FOCUS file to see detailed information
            </Text>
          </div>
        </div>
      </Card>
    );
  }

  // Detect FOCUS-specific columns
  const focusColumns = [
    'BillingAccountId',
    'BillingPeriodStart',
    'BillingPeriodEnd',
    'ChargeType',
    'ConsumedQuantity',
    'ConsumedUnit',
    'CostInBillingCurrency',
    'PublisherName',
    'ResourceId',
    'ResourceName',
    'ServiceName',
    'UsageDate'
  ];

  const detectedFocusColumns = tableInfo.columns?.filter(col => 
    focusColumns.includes(col.name)
  ).map(col => col.name) || [];

  const isFocusFormat = detectedFocusColumns.length > 5;
  const estimatedSize = Math.round((tableInfo.rowCount * tableInfo.columnCount * 50) / (1024 * 1024)); // Rough estimate in MB

  return (
    <Card className="mb-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <DocumentTextIcon className="w-6 h-6 text-blue-500" />
            <Title className="text-white text-lg">FOCUS File Details</Title>
            {isFocusFormat && (
              <Badge color="green" size="sm">
                ✓ Valid FOCUS
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Text className="text-gray-400">
              Last loaded: {lastRefresh}
            </Text>
            {fileName && (
              <Text className="text-gray-400">
                • File: {fileName}
              </Text>
            )}
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Text className="text-gray-400 text-sm">
            {isExpanded ? 'Hide' : 'Show'} Details
          </Text>
          {isExpanded ? (
            <ChevronUpIcon className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDownIcon className="w-4 h-4 text-gray-400" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-6 pt-6 border-t border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Records */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TableCellsIcon className="w-5 h-5 text-blue-400" />
                <Text className="text-gray-500 text-sm font-medium">Total Records</Text>
              </div>
              <Text className="text-white text-2xl font-semibold">
                {tableInfo.rowCount.toLocaleString()}
              </Text>
              <Text className="text-gray-500 text-xs mt-1">
                Cost line items
              </Text>
            </div>

            {/* Columns */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TableCellsIcon className="w-5 h-5 text-cyan-400" />
                <Text className="text-gray-500 text-sm font-medium">Columns</Text>
              </div>
              <Text className="text-white text-2xl font-semibold">
                {tableInfo.columnCount}
              </Text>
              <Text className="text-gray-500 text-xs mt-1">
                {detectedFocusColumns.length} FOCUS standard
              </Text>
            </div>

            {/* Data Format */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CloudIcon className="w-5 h-5 text-violet-400" />
                <Text className="text-gray-500 text-sm font-medium">Format</Text>
              </div>
              <Text className="text-white text-2xl font-semibold">
                FOCUS
              </Text>
              <Text className="text-gray-500 text-xs mt-1">
                FinOps Open Cost
              </Text>
            </div>

            {/* Estimated Size */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CalendarIcon className="w-5 h-5 text-amber-400" />
                <Text className="text-gray-500 text-sm font-medium">Est. Size</Text>
              </div>
              <Text className="text-white text-2xl font-semibold">
                {estimatedSize} MB
              </Text>
              <Text className="text-gray-500 text-xs mt-1">
                In-memory
              </Text>
            </div>
          </div>

          {/* FOCUS Columns Detected */}
          {detectedFocusColumns.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-800">
              <Text className="text-gray-400 text-sm font-medium mb-3">
                Detected FOCUS Columns ({detectedFocusColumns.length})
              </Text>
              <div className="flex flex-wrap gap-2">
                {detectedFocusColumns.slice(0, 12).map((col) => (
                  <Badge key={col} size="sm" color="blue">
                    {col}
                  </Badge>
                ))}
                {detectedFocusColumns.length > 12 && (
                  <Badge size="sm" color="gray">
                    +{detectedFocusColumns.length - 12} more
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
