// FOCUS Query Templates
// Based on: https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec

export interface QueryTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  sql: string;
  focusVersion: string;
  usedInDemo: boolean; // Track which queries we've used
  isPro?: boolean; // Requires Pro features (multi-month data, advanced analytics)
  visualizationType?: 'bar' | 'line' | 'area' | 'donut' | 'table'; // Tremor chart type
}

export const QUERY_CATEGORIES = [
  'Reporting & Analytics',
  'Anomaly Management',
  'Rate Optimization',
  'Allocation',
  'Budgeting',
  'Forecasting',
] as const;

export type QueryCategory = typeof QUERY_CATEGORIES[number];

export const QUERY_LIBRARY: QueryTemplate[] = [
  // REPORTING & ANALYTICS
  {
    id: 'daily-costs',
    name: 'Daily Cost Trends',
    description: 'Analyze total costs by day to identify spending patterns',
    category: 'Reporting & Analytics',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  CAST(BillingPeriodStart AS DATE) as Day,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  ROUND(SUM(EffectiveCost), 2) as TotalEffectiveCost,
  COUNT(*) as ResourceCount
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY CAST(BillingPeriodStart AS DATE), BillingCurrency
ORDER BY Day DESC`,
  },
  {
    id: 'costs-by-service',
    name: 'Cost by Service',
    description: 'Breakdown spending by cloud service',
    category: 'Reporting & Analytics',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'donut',
    sql: `SELECT 
  ServiceName,
  ServiceCategory,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  ROUND(SUM(EffectiveCost), 2) as TotalEffectiveCost,
  COUNT(DISTINCT ResourceId) as UniqueResources
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY ServiceName, ServiceCategory, BillingCurrency
ORDER BY TotalBilledCost DESC
LIMIT 25`,
  },
  {
    id: 'costs-by-region',
    name: 'Cost by Region',
    description: 'Geographic distribution of cloud costs',
    category: 'Reporting & Analytics',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  RegionName,
  RegionId,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  ROUND(SUM(EffectiveCost), 2) as TotalEffectiveCost,
  COUNT(DISTINCT ResourceId) as ResourceCount
FROM focus_data
WHERE ChargeCategory = 'Usage'
  AND RegionName IS NOT NULL
GROUP BY RegionName, RegionId, BillingCurrency
ORDER BY TotalBilledCost DESC`,
  },
  {
    id: 'top-resources',
    name: 'Top 50 Most Expensive Resources',
    description: 'Identify highest-cost individual resources',
    category: 'Reporting & Analytics',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  ResourceId,
  ResourceName,
  ServiceName,
  RegionName,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalCost,
  COUNT(*) as ChargeCount
FROM focus_data
WHERE ChargeCategory = 'Usage'
  AND ResourceId IS NOT NULL
GROUP BY ResourceId, ResourceName, ServiceName, RegionName, BillingCurrency
ORDER BY TotalCost DESC
LIMIT 50`,
  },
  {
    id: 'service-category-breakdown',
    name: 'Service Category Breakdown',
    description: 'Cost breakdown by service category and service name',
    category: 'Reporting & Analytics',
    focusVersion: '1.1',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  ServiceCategory,
  ServiceName,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  COUNT(*) as LineItemCount
FROM focus_data
WHERE ChargeCategory = 'Usage'
  AND ServiceCategory IS NOT NULL
GROUP BY ServiceCategory, ServiceName, BillingCurrency
ORDER BY TotalBilledCost DESC
LIMIT 50`,
  },

  // ANOMALY MANAGEMENT
  {
    id: 'daily-spending-by-subaccount',
    name: 'Daily Spending by Subaccount (Pro)',
    description: 'Identify anomalous spending patterns per subaccount - requires historical data',
    category: 'Anomaly Management',
    focusVersion: '1.0',
    usedInDemo: true,
    isPro: true,
    visualizationType: 'table',
    sql: `SELECT 
  CAST(BillingPeriodStart AS DATE) as Day,
  SubAccountId,
  SubAccountName,
  ROUND(SUM(BilledCost), 2) as DailyCost,
  ROUND(AVG(SUM(BilledCost) ) OVER (
    PARTITION BY SubAccountId 
    ORDER BY CAST(BillingPeriodStart AS DATE)
    ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING
  ), 2) as SevenDayAvg
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY CAST(BillingPeriodStart AS DATE), SubAccountId, SubAccountName
ORDER BY Day DESC, DailyCost DESC
LIMIT 100`,
  },
  {
    id: 'service-costs-by-region',
    name: 'Service Costs by Region',
    description: 'Detect regional cost anomalies for services',
    category: 'Anomaly Management',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  ServiceName,
  RegionName,
  CAST(BillingPeriodStart AS DATE) as Day,
  ROUND(SUM(BilledCost), 2) as Cost,
  COUNT(DISTINCT ResourceId) as Resources
FROM focus_data
WHERE ChargeCategory = 'Usage'
  AND RegionName IS NOT NULL
GROUP BY ServiceName, RegionName, CAST(BillingPeriodStart AS DATE)
HAVING SUM(BilledCost) > 0
ORDER BY Day DESC, Cost DESC
LIMIT 100`,
  },

  // RATE OPTIMIZATION
  {
    id: 'commitment-discount-coverage',
    name: 'Commitment Discount Coverage',
    description: 'Analyze usage covered by reservations/savings plans',
    category: 'Rate Optimization',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  ServiceName,
  CASE 
    WHEN CommitmentDiscountId IS NOT NULL THEN 'Covered'
    ELSE 'On-Demand'
  END as CoverageType,
  CommitmentDiscountType,
  ROUND(SUM(BilledCost), 2) as TotalCost,
  ROUND(SUM(EffectiveCost), 2) as EffectiveCost,
  ROUND((SUM(BilledCost) - SUM(EffectiveCost)), 2) as Savings
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY ServiceName, CoverageType, CommitmentDiscountType
ORDER BY TotalCost DESC`,
  },
  {
    id: 'unused-commitments',
    name: 'Unused Commitment Discounts',
    description: 'Find underutilized reservations and savings plans',
    category: 'Rate Optimization',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  CommitmentDiscountId,
  CommitmentDiscountType,
  CommitmentDiscountStatus,
  ServiceName,
  ROUND(SUM(BilledCost), 2) as TotalCost,
  ROUND(SUM(EffectiveCost), 2) as EffectiveCost
FROM focus_data
WHERE CommitmentDiscountStatus = 'Unused'
  AND ChargeCategory = 'Usage'
GROUP BY CommitmentDiscountId, CommitmentDiscountType, CommitmentDiscountStatus, ServiceName
ORDER BY TotalCost DESC`,
  },

  // ALLOCATION
  {
    id: 'costs-by-tag',
    name: 'Cost Allocation by Tags',
    description: 'Analyze costs using resource tags',
    category: 'Allocation',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  Tags,
  ServiceName,
  ROUND(SUM(BilledCost), 2) as TotalCost,
  COUNT(DISTINCT ResourceId) as Resources
FROM focus_data
WHERE ChargeCategory = 'Usage'
  AND Tags IS NOT NULL
GROUP BY Tags, ServiceName
ORDER BY TotalCost DESC
LIMIT 50`,
  },
  {
    id: 'subaccount-summary',
    name: 'Subaccount Cost Summary',
    description: 'Total costs per billing subaccount',
    category: 'Allocation',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: false,
    visualizationType: 'table',
    sql: `SELECT 
  SubAccountId,
  SubAccountName,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  ROUND(SUM(EffectiveCost), 2) as TotalEffectiveCost,
  COUNT(DISTINCT ServiceName) as ServiceCount,
  COUNT(DISTINCT ResourceId) as ResourceCount
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY SubAccountId, SubAccountName, BillingCurrency
ORDER BY TotalBilledCost DESC`,
  },

  // BUDGETING
  {
    id: 'monthly-spending',
    name: 'Monthly Spending Summary (Pro)',
    description: 'Aggregate costs by billing month - requires multi-month data',
    category: 'Budgeting',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: true,
    visualizationType: 'table',
    sql: `SELECT 
  DATE_TRUNC('month', BillingPeriodStart) as Month,
  BillingCurrency,
  ROUND(SUM(BilledCost), 2) as TotalBilledCost,
  ROUND(SUM(EffectiveCost), 2) as TotalEffectiveCost,
  COUNT(DISTINCT SubAccountId) as Subaccounts,
  COUNT(DISTINCT ServiceName) as Services
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY Month, BillingCurrency
ORDER BY Month DESC`,
  },
  {
    id: 'service-month-over-month',
    name: 'Service Cost Month-over-Month (Pro)',
    description: 'Compare service costs across months - requires multi-month data',
    category: 'Budgeting',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: true,
    visualizationType: 'table',
    sql: `SELECT 
  DATE_TRUNC('month', BillingPeriodStart) as Month,
  ServiceName,
  ServiceCategory,
  ROUND(SUM(BilledCost), 2) as MonthlyCost
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY Month, ServiceName, ServiceCategory
ORDER BY Month DESC, MonthlyCost DESC
LIMIT 100`,
  },

  // FORECASTING
  {
    id: 'historical-trends',
    name: 'Historical Usage Trends (Pro)',
    description: 'Daily cost trends for forecasting - requires historical data',
    category: 'Forecasting',
    focusVersion: '1.0',
    usedInDemo: false,
    isPro: true,
    visualizationType: 'table',
    sql: `SELECT 
  CAST(BillingPeriodStart AS DATE) as Day,
  ServiceName,
  ROUND(SUM(BilledCost), 2) as DailyCost,
  ROUND(AVG(SUM(BilledCost) ) OVER (
    PARTITION BY ServiceName 
    ORDER BY CAST(BillingPeriodStart AS DATE)
    ROWS BETWEEN 30 PRECEDING AND CURRENT ROW
  ), 2) as ThirtyDayMA
FROM focus_data
WHERE ChargeCategory = 'Usage'
GROUP BY CAST(BillingPeriodStart AS DATE), ServiceName
ORDER BY Day DESC, DailyCost DESC
LIMIT 500`,
  },
];

// Helper to get queries by category
export function getQueriesByCategory(category: QueryCategory): QueryTemplate[] {
  return QUERY_LIBRARY.filter(q => q.category === category);
}

// Helper to search queries
export function searchQueries(searchTerm: string): QueryTemplate[] {
  const term = searchTerm.toLowerCase();
  return QUERY_LIBRARY.filter(
    q => 
      q.name.toLowerCase().includes(term) ||
      q.description.toLowerCase().includes(term) ||
      q.category.toLowerCase().includes(term)
  );
}
