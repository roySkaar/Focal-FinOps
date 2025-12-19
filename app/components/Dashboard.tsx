'use client';

import { Card, Title, Text, AreaChart, BarChart, DonutChart, Grid, Flex, Metric, BadgeDelta } from '@tremor/react';
import { useMemo } from 'react';
import { useCurrency } from '../lib/CurrencyContext';
import CurrencySelector from './CurrencySelector';
import FileDetails from './FileDetails';

interface DashboardProps {
  tableInfo: { 
    rowCount: number; 
    columnCount: number;
    columns?: { name: string; type: string }[];
    preview?: any[];
  } | null;
  isLoading?: boolean;
}

export default function Dashboard({ tableInfo, isLoading }: DashboardProps) {
  const { formatCurrency } = useCurrency();

  // Mock data for demonstration - will be replaced with real data later
  const mockChartData = useMemo(() => [
    { month: 'Jan', spend: 12000, budget: 15000 },
    { month: 'Feb', spend: 13500, budget: 15000 },
    { month: 'Mar', spend: 14200, budget: 15000 },
    { month: 'Apr', spend: 15800, budget: 15000 },
    { month: 'May', spend: 14500, budget: 15000 },
    { month: 'Jun', spend: 16200, budget: 15000 },
  ], []);

  const mockServiceData = useMemo(() => [
    { name: 'Compute', value: 45 },
    { name: 'Storage', value: 25 },
    { name: 'Database', value: 15 },
    { name: 'Network', value: 10 },
    { name: 'Other', value: 5 },
  ], []);

  const mockRegionData = useMemo(() => [
    { region: 'US East', cost: 25000 },
    { region: 'US West', cost: 18000 },
    { region: 'EU Central', cost: 15000 },
    { region: 'Asia Pacific', cost: 12000 },
  ], []);

  if (!tableInfo && !isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <Title className="text-white text-xl">No Data Loaded</Title>
          <Text className="text-gray-400">
            Upload your FOCUS file using the sidebar to view your cloud cost analytics
          </Text>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <Text className="text-gray-400">Loading dashboard...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <Title className="text-white text-2xl mb-2">Cloud Cost Dashboard</Title>
          <Text className="text-gray-400">
            Overview of your cloud spending and resource utilization
          </Text>
        </div>
        <CurrencySelector />
      </div>

      {/* File Details */}
      <FileDetails tableInfo={tableInfo} />

      {/* Key Metrics */}
      <Grid numItemsSm={2} numItemsLg={4} className="gap-6">
        <Card decoration="top" decorationColor="blue">
          <Text className="text-gray-400">Total Spend (MTD)</Text>
          <Metric className="text-white mt-2">{formatCurrency(16200)}</Metric>
          <Flex className="mt-4">
            <Text className="text-gray-500 text-sm">vs last month</Text>
            <BadgeDelta deltaType="increase" size="xs">8%</BadgeDelta>
          </Flex>
        </Card>

        <Card decoration="top" decorationColor="green">
          <Text className="text-gray-400">Budget Remaining</Text>
          <Metric className="text-white mt-2">{formatCurrency(3800)}</Metric>
          <Flex className="mt-4">
            <Text className="text-gray-500 text-sm">of {formatCurrency(20000)}</Text>
            <BadgeDelta deltaType="moderateDecrease" size="xs">19%</BadgeDelta>
          </Flex>
        </Card>

        <Card decoration="top" decorationColor="amber">
          <Text className="text-gray-400">Active Resources</Text>
          <Metric className="text-white mt-2">{tableInfo?.rowCount.toLocaleString() || '0'}</Metric>
          <Flex className="mt-4">
            <Text className="text-gray-500 text-sm">total records</Text>
          </Flex>
        </Card>

        <Card decoration="top" decorationColor="violet">
          <Text className="text-gray-400">Cost per Resource</Text>
          <Metric className="text-white mt-2">{formatCurrency(24.50)}</Metric>
          <Flex className="mt-4">
            <Text className="text-gray-500 text-sm">average</Text>
            <BadgeDelta deltaType="moderateIncrease" size="xs">3%</BadgeDelta>
          </Flex>
        </Card>
      </Grid>

      {/* Spend Trend */}
      <Card>
        <Title className="text-white mb-4">Spending Trend</Title>
        <AreaChart
          className="h-72 mt-4"
          data={mockChartData}
          index="month"
          categories={["spend", "budget"]}
          colors={["blue", "gray"]}
          valueFormatter={formatCurrency}
          showLegend={true}
          showGridLines={true}
          showAnimation={true}
        />
      </Card>

      {/* Service Breakdown & Regional Costs */}
      <Grid numItemsLg={2} className="gap-6">
        <Card>
          <Title className="text-white mb-4">Cost by Service</Title>
          <DonutChart
            className="h-64 mt-4"
            data={mockServiceData}
            category="value"
            index="name"
            colors={["blue", "cyan", "indigo", "violet", "purple"]}
            valueFormatter={(value) => `${value}%`}
            showAnimation={true}
          />
        </Card>

        <Card>
          <Title className="text-white mb-4">Cost by Region</Title>
          <BarChart
            className="h-64 mt-4"
            data={mockRegionData}
            index="region"
            categories={["cost"]}
            colors={["blue"]}
            valueFormatter={formatCurrency}
            showAnimation={true}
            showLegend={false}
          />
        </Card>
      </Grid>

      {/* Data Info */}
      {tableInfo && (
        <Card>
          <Title className="text-white mb-2">Dataset Information</Title>
          <Grid numItemsSm={2} numItemsLg={4} className="gap-4 mt-4">
            <div>
              <Text className="text-gray-500 text-sm">Total Records</Text>
              <Text className="text-white text-lg font-semibold mt-1">
                {tableInfo.rowCount.toLocaleString()}
              </Text>
            </div>
            <div>
              <Text className="text-gray-500 text-sm">Columns</Text>
              <Text className="text-white text-lg font-semibold mt-1">
                {tableInfo.columnCount}
              </Text>
            </div>
            <div>
              <Text className="text-gray-500 text-sm">Data Source</Text>
              <Text className="text-white text-lg font-semibold mt-1">
                FOCUS Format
              </Text>
            </div>
            <div>
              <Text className="text-gray-500 text-sm">Status</Text>
              <Text className="text-green-400 text-lg font-semibold mt-1">
                ✓ Loaded
              </Text>
            </div>
          </Grid>
        </Card>
      )}
    </div>
  );
}
