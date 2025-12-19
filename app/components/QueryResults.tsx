'use client';

import { useState, useMemo } from 'react';
import { Card, Title, Text, Table, TableHead, TableRow, TableHeaderCell, TableBody, TableCell, Badge, BarChart, AreaChart, DonutChart, LineChart, List, ListItem } from '@tremor/react';
import { ChartBarIcon, PresentationChartLineIcon, ChartPieIcon, TableCellsIcon } from '@heroicons/react/24/outline';
import type { QueryResult } from '../engine/hooks/useQueryRunner';
import type { QueryTemplate } from '../engine/queries';
import { useCurrency } from '../lib/CurrencyContext';

type VisualizationType = 'bar' | 'line' | 'area' | 'donut' | 'table';

interface QueryResultsProps {
  query: QueryTemplate;
  result: QueryResult;
  onClose: () => void;
}

export default function QueryResults({ query, result, onClose }: QueryResultsProps) {
  const { formatCurrency } = useCurrency();
  const [selectedViz, setSelectedViz] = useState<VisualizationType>(
    query.visualizationType || 'bar'
  );
  
  // Check if result has numeric columns for charting
  const numericColumns = result.columns.filter(col => {
    if (!result.rows[0]) return false;
    
    const firstValue = result.rows[0][col];
    const valueType = typeof firstValue;
    
    console.log(`🔍 Checking column "${col}":`, {
      value: firstValue,
      type: valueType,
      isNull: firstValue === null,
      isUndefined: firstValue === undefined
    });
    
    // Skip obviously non-numeric columns by name (but allow columns with 'cost', 'price', 'amount', etc.)
    const colLower = col.toLowerCase();
    const isLabelColumn = (
      (colLower.includes('name') && !colLower.includes('cost')) ||
      (colLower.includes('id') && !colLower.includes('cost')) ||
      colLower.includes('category') || 
      colLower.includes('currency') ||
      (colLower.includes('date') && !colLower.includes('update')) ||
      colLower.includes('day') ||
      (colLower.includes('region') && !colLower.includes('count')) ||
      colLower.includes('status') || 
      colLower.includes('description') ||
      colLower === 'type' || colLower === 'servicetype'
    );
    
    if (isLabelColumn) {
      console.log(`❌ Column "${col}" excluded as label column`);
      return false;
    }
    
    // Check if it's a number type (DuckDB now returns proper numbers)
    if (valueType === 'number' && isFinite(firstValue)) {
      console.log(`✅ Column "${col}" is numeric (type: ${valueType}, value: ${firstValue})`);
      return true;
    }
    
    // Check if it's a string that looks like a number (fallback for CSV imports)
    if (valueType === 'string') {
      const trimmed = firstValue.trim();
      const num = parseFloat(trimmed);
      const isNumeric = !isNaN(num) && trimmed !== '' && isFinite(num);
      if (isNumeric) {
        console.log(`✅ Column "${col}" is numeric string (value: ${trimmed})`);
        return true;
      }
    }
    
    console.log(`❌ Column "${col}" is not numeric`);
    return false;
  });

  // Find potential label column (non-numeric column)
  const labelColumn = result.columns.find(col => !numericColumns.includes(col)) || result.columns[0];
  
  console.log('📊 CHART DETECTION SUMMARY:', {
    query: query.name,
    allColumns: result.columns,
    numericColumns: numericColumns,
    labelColumn: labelColumn,
    rowCount: result.rows.length,
    firstRow: result.rows[0]
  });
  
  // Detect if this is currency data
  const isCurrencyChart = numericColumns.some(col => 
    col.toLowerCase().includes('cost') ||
    col.toLowerCase().includes('price') ||
    col.toLowerCase().includes('amount') ||
    col.toLowerCase().includes('savings') ||
    col.toLowerCase().includes('billed')
  );
  
  // Prepare chart data - always try if we have any rows and numeric columns
  const canChart = result.rows.length > 0 && numericColumns.length > 0;
  
  console.log('🎯 CAN CHART:', canChart, '| isCurrency:', isCurrencyChart);
  
  const chartData = canChart ? result.rows.slice(0, 50).map((row, idx) => {
    const dataPoint: any = {};
    
    // Get label from first non-numeric column
    const labelValue = row[labelColumn];
    if (labelValue !== null && labelValue !== undefined) {
      const labelStr = String(labelValue);
      // Shorten long labels
      dataPoint.name = labelStr.length > 35 ? labelStr.substring(0, 32) + '...' : labelStr;
    } else {
      dataPoint.name = `Row ${idx + 1}`;
    }
    
    // Get value from first numeric column
    if (numericColumns.length > 0) {
      const rawValue = row[numericColumns[0]];
      let numValue = 0;
      
      // With proper type casting, values should be numbers
      if (typeof rawValue === 'number') {
        numValue = rawValue;
      } else if (typeof rawValue === 'string') {
        numValue = parseFloat(rawValue);
      } else if (rawValue !== null && rawValue !== undefined) {
        numValue = Number(rawValue);
      }
      
      // Ensure positive value for charts - must be a plain number
      const finalValue = isNaN(numValue) || !isFinite(numValue) ? 0 : Math.abs(numValue);
      dataPoint.value = Number(finalValue);
    }
    
    return dataPoint;
  }).filter(d => d.value > 0 && isFinite(d.value)) : []; // Filter out invalid values
  
  // Calculate total and percentages for donut chart list
  const chartTotal = useMemo(() => 
    chartData.reduce((sum, item) => sum + item.value, 0)
  , [chartData]);

  const chartDataWithShares = useMemo(() => 
    chartData.map(item => ({
      ...item,
      share: chartTotal > 0 ? ((item.value / chartTotal) * 100).toFixed(1) + '%' : '0%'
    }))
  , [chartData, chartTotal]);

  // Debug logging
  if (chartDataWithShares.length > 0) {
    console.log('Query:', query.name);
    console.log('Numeric columns:', numericColumns);
    console.log('Label column:', labelColumn);
    console.log('Chart data sample:', chartDataWithShares.slice(0, 3));
    console.log('Total:', chartTotal);
    console.log('Can chart:', canChart);
  }

  const colors = ['cyan', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose', 'red', 'orange'];

  return (
    <div className="space-y-6">
      {/* Header with Close Button */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Title className="text-white text-2xl">Query Results</Title>
          <Badge color="green">{result.rowCount.toLocaleString()} rows</Badge>
          <Badge color="purple">{result.executionTime.toFixed(0)}ms</Badge>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          title="Close"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Query Info Card */}
      <Card>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge color="blue">{query.category}</Badge>
            <Badge color="gray" size="xs">ID: {query.id}</Badge>
          </div>
          <Title className="text-lg">{query.name}</Title>
          <Text className="text-gray-400">{query.description}</Text>
        </div>
      </Card>

      {/* SQL Query Card - Hidden initially */}
      <Card>
        <details>
          <summary className="cursor-pointer text-white font-semibold hover:text-blue-400 transition-colors">
            View SQL Query
          </summary>
          <pre className="mt-4 p-4 bg-gray-900 rounded-lg overflow-x-auto text-sm text-gray-300">
            <code>{query.sql}</code>
          </pre>
        </details>
      </Card>

      {/* Visualization Block Picker - Always show */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <Title>Visualization</Title>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedViz('bar')}
              disabled={!canChart}
              className={`p-2 rounded-lg transition-colors ${
                selectedViz === 'bar'
                  ? 'bg-blue-600 text-white'
                  : canChart 
                    ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
              }`}
              title="Bar Chart"
            >
              <ChartBarIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedViz('area')}
              disabled={!canChart}
              className={`p-2 rounded-lg transition-colors ${
                selectedViz === 'area'
                  ? 'bg-blue-600 text-white'
                  : canChart 
                    ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
              }`}
              title="Area Chart"
            >
              <PresentationChartLineIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedViz('line')}
              disabled={!canChart}
              className={`p-2 rounded-lg transition-colors ${
                selectedViz === 'line'
                  ? 'bg-blue-600 text-white'
                  : canChart 
                    ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
              }`}
              title="Line Chart"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </button>
            <button
              onClick={() => setSelectedViz('donut')}
              disabled={!canChart}
              className={`p-2 rounded-lg transition-colors ${
                selectedViz === 'donut'
                  ? 'bg-blue-600 text-white'
                  : canChart 
                    ? 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
              }`}
              title="Donut Chart"
            >
              <ChartPieIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedViz('table')}
              className={`p-2 rounded-lg transition-colors ${
                selectedViz === 'table'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
              title="Table View"
            >
              <TableCellsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Render selected visualization or message */}
        {!canChart && selectedViz !== 'table' ? (
          <div className="text-center py-12">
            <Text className="text-gray-400">
              No visualizable data available. View results in the table below.
            </Text>
          </div>
        ) : (
          <>
            {/* Render selected visualization */}
          {selectedViz === 'bar' && (
            <BarChart
              data={chartData}
              index="name"
              categories={['value']}
              colors={['blue']}
              valueFormatter={(value) => isCurrencyChart ? `${value.toLocaleString()}` : value.toLocaleString()}
              yAxisWidth={80}
              showLegend={false}
            />
          )}
          {selectedViz === 'area' && (
            <AreaChart
              data={chartData}
              index="name"
              categories={['value']}
              colors={['blue']}
              valueFormatter={(value) => isCurrencyChart ? `${value.toLocaleString()}` : value.toLocaleString()}
              yAxisWidth={80}
              showLegend={false}
            />
          )}
          {selectedViz === 'line' && (
            <LineChart
              data={chartData}
              index="name"
              categories={['value']}
              colors={['blue']}
              valueFormatter={(value) => isCurrencyChart ? `${value.toLocaleString()}` : value.toLocaleString()}
              yAxisWidth={80}
              showLegend={false}
            />
          )}
          {selectedViz === 'donut' && (
            <div className="mx-auto max-w-2xl space-y-6">
              {chartDataWithShares.length > 0 ? (
                <div className="h-80 w-full flex items-center justify-center">
                  <DonutChart
                    data={chartDataWithShares.slice(0, 10)}
                    category="value"
                    index="name"
                    colors={colors}
                    valueFormatter={(value) => {
                      const num = Number(value);
                      return isCurrencyChart ? formatCurrency(num) : num.toLocaleString();
                    }}
                    showLabel={true}
                    showAnimation={true}
                  />
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center">
                  <Text className="text-gray-400">No data available for chart</Text>
                </div>
              )}
              
              <div>
                <div className="flex items-center justify-between text-tremor-label text-tremor-content dark:text-dark-tremor-content mb-2">
                  <span>Category</span>
                  <span>Amount / Share</span>
                </div>
                <List>
                  {chartDataWithShares.slice(0, 10).map((item, idx) => (
                    <ListItem key={item.name} className="space-x-6">
                      <div className="flex items-center space-x-2.5 truncate">
                        <span
                          className={`bg-${colors[idx]}-500 size-2.5 shrink-0 rounded-sm`}
                          aria-hidden={true}
                          style={{ backgroundColor: `var(--${colors[idx]}-500)` }}
                        />
                        <span className="truncate dark:text-dark-tremor-content-emphasis">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium tabular-nums text-tremor-content-strong dark:text-dark-tremor-content-strong">
                          {isCurrencyChart ? formatCurrency(item.value) : item.value.toLocaleString()}
                        </span>
                        <span className="rounded-tremor-small bg-tremor-background-subtle px-1.5 py-0.5 text-tremor-label font-medium tabular-nums text-tremor-content-emphasis dark:bg-dark-tremor-background-subtle dark:text-dark-tremor-content-emphasis">
                          {item.share}
                        </span>
                      </div>
                    </ListItem>
                  ))}
                </List>
              </div>
              
              {chartData.length > 10 && (
                <Text className="text-center text-gray-400 text-sm">
                  Showing top 10 of {chartData.length} items
                </Text>
              )}
            </div>
          )}
          {selectedViz === 'table' && (
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    {result.columns.slice(0, 8).map((col, idx) => (
                      <TableHeaderCell key={idx}>{col}</TableHeaderCell>
                    ))}
                    {result.columns.length > 8 && <TableHeaderCell>...</TableHeaderCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.rows.slice(0, 50).map((row, rowIdx) => (
                    <TableRow key={rowIdx}>
                      {result.columns.slice(0, 8).map((col, colIdx) => (
                        <TableCell key={colIdx}>
                          {formatCellValue(row[col], col)}
                        </TableCell>
                      ))}
                      {result.columns.length > 8 && <TableCell>...</TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          </>
        )}
      </Card>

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
      // With proper type casting, values are already in correct decimal format
      return value.toLocaleString(undefined, { 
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
