'use client';

import { Card, Title, Text, Table, TableHead, TableRow, TableHeaderCell, TableBody, TableCell, Badge, BarChart } from '@tremor/react';
import type { QueryResult } from '../engine/hooks/useQueryRunner';
import type { QueryTemplate } from '../engine/queries';

interface QueryResultsProps {
  query: QueryTemplate;
  result: QueryResult;
  onClose: () => void;
}

export default function QueryResults({ query, result, onClose }: QueryResultsProps) {
  // Check if result has numeric columns for charting (but ignore huge BigInts)
  const numericColumns = result.columns.filter(col => {
    const firstValue = result.rows[0]?.[col];
    if (typeof firstValue === 'bigint') return false; // Skip BigInts
    if (typeof firstValue === 'number') return true;
    if (typeof firstValue === 'string') {
      const num = Number(firstValue);
      // Only consider safe numbers (not too large)
      return !isNaN(num) && Number.isSafeInteger(num) && Math.abs(num) < 1e15;
    }
    return false;
  });

  // Prepare chart data if we have suitable columns
  const canChart = result.rows.length > 0 && result.rows.length <= 100 && numericColumns.length > 0;
  const firstNumericCol = numericColumns[0];
  const isCurrencyChart = firstNumericCol && (
    firstNumericCol.toLowerCase().includes('cost') ||
    firstNumericCol.toLowerCase().includes('price') ||
    firstNumericCol.toLowerCase().includes('amount') ||
    firstNumericCol.toLowerCase().includes('savings')
  );
  
  const chartData = canChart ? result.rows.map(row => {
    const dataPoint: any = {};
    // Use first non-numeric column as label, or first column
    const labelCol = result.columns.find(col => !numericColumns.includes(col)) || result.columns[0];
    dataPoint.name = String(row[labelCol] || 'N/A').substring(0, 30);
    
    // Add first numeric column as value (safely convert and format currency if needed)
    if (numericColumns.length > 0) {
      const rawValue = row[numericColumns[0]];
      let numValue = typeof rawValue === 'number' ? rawValue : parseFloat(String(rawValue));
      // Convert currency values from integer storage to decimal
      if (isCurrencyChart) {
        numValue = numValue / 100;
      }
      dataPoint.value = numValue;
    }
    
    return dataPoint;
  }).slice(0, 20) : []; // Limit to 20 for readability

  return (
    <div className="space-y-6">
      {/* Query Info Header with Category Badge */}
      <Card>
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Badge color="blue">{query.category}</Badge>
              <Badge color="gray">ID: {query.id}</Badge>
            </div>
            <Title>{query.name}</Title>
            <Text className="mt-2">{query.description}</Text>
            <div className="flex gap-2 mt-3">
              <Badge color="blue">{query.category}</Badge>
              <Badge color="green">{result.rowCount.toLocaleString()} rows</Badge>
              <Badge color="purple">{result.executionTime.toFixed(0)}ms</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              ← Back to Queries
            </button>
          </div>
        </div>
      </Card>

      {/* Chart Visualization */}
      {canChart && chartData.length > 0 && (
        <Card>
          <Title className="mb-4">Visualization</Title>
          <BarChart
            data={chartData}
            index="name"
            categories={['value']}
            colors={['blue']}
            valueFormatter={(value) => value.toLocaleString()}
            yAxisWidth={80}
            showLegend={false}
          />
        </Card>
      )}

      {/* Data Table */}
      <Card>
        <Title className="mb-4">Results ({result.rowCount.toLocaleString()} rows)</Title>
        
        {result.rowCount === 0 ? (
          <Text className="text-center text-gray-400 py-8">
            No results returned
          </Text>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  {result.columns.map((col, idx) => (
                    <TableHeaderCell key={idx}>{col}</TableHeaderCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {result.rows.slice(0, 100).map((row, rowIdx) => (
                  <TableRow key={rowIdx}>
                    {result.columns.map((col, colIdx) => (
                      <TableCell key={colIdx}>
                        {formatCellValue(row[col], col)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {result.rowCount > 100 && (
              <Text className="text-center text-gray-400 mt-4">
                Showing first 100 of {result.rowCount.toLocaleString()} rows
              </Text>
            )}
          </div>
        )}

        {/* Export Options */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => exportToCSV(result, query.name)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportToJSON(result, query.name)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
          >
            Export JSON
          </button>
        </div>
      </Card>
    </div>
  );
}

function formatCellValue(value: any, columnName?: string): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'bigint') return value.toString(); // Handle BigInt
  if (typeof value === 'number') {
    // Check if column name suggests it's a date/timestamp
    const isTimestamp = columnName && (
      columnName.toLowerCase().includes('date') ||
      columnName.toLowerCase().includes('day') ||
      columnName.toLowerCase().includes('month') ||
      columnName.toLowerCase().includes('time')
    );
    
    // If it looks like a timestamp (large number), try to format as date
    if (isTimestamp && value > 1000000000000) {
      try {
        const date = new Date(value);
        return date.toISOString().split('T')[0]; // Just the date part YYYY-MM-DD
      } catch {
        // If conversion fails, continue with regular number formatting
      }
    }
    
    // Check if this is a currency/cost column (needs /100 and 2 decimal places)
    const colLower = columnName?.toLowerCase() || '';
    const isCurrency = (
      colLower.includes('cost') ||
      colLower.includes('price') ||
      colLower.includes('amount') ||
      colLower.includes('saving') ||  // catches both 'savings' and 'saving'
      colLower.includes('spend') ||
      colLower.includes('charge') ||
      colLower.includes('revenue') ||
      colLower.includes('fee') ||
      colLower.includes('avg') // Catch SevenDayAvg etc
    );
    
    if (isCurrency) {
      // Divide by 100 to convert from integer storage to decimal currency
      const currencyValue = value / 100;
      return currencyValue.toLocaleString(undefined, { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
      });
    }
    
    // Format other numbers with commas
    return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
  }
  if (typeof value === 'boolean') return value.toString();
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function exportToCSV(result: QueryResult, queryName: string) {
  const csv = [
    result.columns.join(','),
    ...result.rows.map(row =>
      result.columns.map(col => {
        const value = row[col];
        const stringValue = formatCellValue(value);
        // Escape quotes and wrap in quotes if contains comma
        return stringValue.includes(',') ? `"${stringValue.replace(/"/g, '""')}"` : stringValue;
      }).join(',')
    )
  ].join('\n');

  downloadFile(csv, `${queryName.replace(/\s+/g, '_')}.csv`, 'text/csv');
}

function exportToJSON(result: QueryResult, queryName: string) {
  const json = JSON.stringify(result.rows, null, 2);
  downloadFile(json, `${queryName.replace(/\s+/g, '_')}.json`, 'application/json');
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
