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

  // Use mock data for exploration mode when no data is loaded
  const isUsingMockData = !tableInfo;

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
      {/* Demo Mode Banner */}
      {isUsingMockData && (
        <Card className="bg-amber-500/10 border border-amber-500/50">
          <Flex>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
              <div>
                <Text className="text-amber-400 font-semibold">Demo Mode</Text>
                <Text className="text-gray-400 text-sm">Upload your FOCUS file to view real data</Text>
              </div>
            </div>
          </Flex>
        </Card>
      )}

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
      {tableInfo && <FileDetails tableInfo={tableInfo} />}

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
