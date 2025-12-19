'use client';

import { Card, Title, Text } from '@tremor/react';
import { useState } from 'react';
import { useCurrency } from '../lib/CurrencyContext';
import { 
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon 
} from '@heroicons/react/24/outline';
import Filters from './Filters';

interface DetailsViewProps {
  tableInfo: {
    rowCount: number;
    columnCount: number;
    columns?: { name: string; type: string }[];
    preview?: any[];
  } | null;
}

export default function DetailsView({ tableInfo }: DetailsViewProps) {
  const { formatCurrency } = useCurrency();
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const rowsPerPage = 20;
  
  // Mock data for demo mode
  const mockColumns = [
    { name: 'BillingAccountId', type: 'VARCHAR' },
    { name: 'BillingAccountName', type: 'VARCHAR' },
    { name: 'BillingPeriodStart', type: 'DATE' },
    { name: 'BillingPeriodEnd', type: 'DATE' },
    { name: 'ChargeCategory', type: 'VARCHAR' },
    { name: 'ChargeClass', type: 'VARCHAR' },
    { name: 'ChargeDescription', type: 'VARCHAR' },
    { name: 'ChargeFrequency', type: 'VARCHAR' },
    { name: 'ChargePeriodStart', type: 'TIMESTAMP' },
    { name: 'ChargePeriodEnd', type: 'TIMESTAMP' },
    { name: 'CommitmentDiscountCategory', type: 'VARCHAR' },
    { name: 'CommitmentDiscountId', type: 'VARCHAR' },
    { name: 'CommitmentDiscountName', type: 'VARCHAR' },
    { name: 'CommitmentDiscountStatus', type: 'VARCHAR' },
    { name: 'CommitmentDiscountType', type: 'VARCHAR' },
    { name: 'ConsumedQuantity', type: 'DECIMAL' },
    { name: 'ConsumedUnit', type: 'VARCHAR' },
    { name: 'ContractedCost', type: 'DECIMAL' },
    { name: 'ContractedUnitPrice', type: 'DECIMAL' },
    { name: 'EffectiveCost', type: 'DECIMAL' },
    { name: 'InvoiceIssuerName', type: 'VARCHAR' },
    { name: 'ListCost', type: 'DECIMAL' },
    { name: 'ListUnitPrice', type: 'DECIMAL' },
    { name: 'PricingCategory', type: 'VARCHAR' },
    { name: 'PricingQuantity', type: 'DECIMAL' },
    { name: 'PricingUnit', type: 'VARCHAR' },
    { name: 'ProviderName', type: 'VARCHAR' },
    { name: 'PublisherName', type: 'VARCHAR' },
    { name: 'Region', type: 'VARCHAR' },
    { name: 'ResourceId', type: 'VARCHAR' },
    { name: 'ResourceName', type: 'VARCHAR' },
    { name: 'ResourceType', type: 'VARCHAR' },
    { name: 'ServiceCategory', type: 'VARCHAR' },
    { name: 'ServiceName', type: 'VARCHAR' },
    { name: 'SkuId', type: 'VARCHAR' },
    { name: 'SkuPriceId', type: 'VARCHAR' },
    { name: 'SubAccountId', type: 'VARCHAR' },
    { name: 'SubAccountName', type: 'VARCHAR' },
    { name: 'Tags', type: 'JSON' },
  ];

  const services = ['Azure Virtual Machines', 'Azure Storage', 'Azure SQL Database', 'Azure App Service', 'Azure Functions'];
  const regions = ['eastus', 'westus', 'northeurope', 'westeurope', 'japaneast'];
  const chargeTypes = ['Usage', 'Purchase', 'Tax', 'Refund'];
  
  const mockData = Array.from({ length: 150 }, (_, i) => ({
    BillingAccountId: '12345678',
    BillingAccountName: 'Production Account',
    BillingPeriodStart: '2024-12-01',
    BillingPeriodEnd: '2024-12-31',
    ChargeCategory: 'Usage',
    ChargeClass: 'Regular',
    ChargeDescription: 'Virtual Machine usage',
    ChargeFrequency: 'Usage-Based',
    ChargePeriodStart: `2024-12-${String(Math.floor(i / 5) + 1).padStart(2, '0')}T00:00:00Z`,
    ChargePeriodEnd: `2024-12-${String(Math.floor(i / 5) + 1).padStart(2, '0')}T23:59:59Z`,
    CommitmentDiscountCategory: i % 3 === 0 ? 'Commitment-Based' : null,
    CommitmentDiscountId: i % 3 === 0 ? `cd-${i}` : null,
    CommitmentDiscountName: i % 3 === 0 ? 'Reserved Instance' : null,
    CommitmentDiscountStatus: i % 3 === 0 ? 'Active' : null,
    CommitmentDiscountType: i % 3 === 0 ? 'Reserved' : null,
    ConsumedQuantity: (Math.random() * 100).toFixed(2),
    ConsumedUnit: 'Hours',
    ContractedCost: (Math.random() * 1000).toFixed(2),
    ContractedUnitPrice: (Math.random() * 10).toFixed(4),
    EffectiveCost: (Math.random() * 1000).toFixed(2),
    InvoiceIssuerName: 'Microsoft Azure',
    ListCost: (Math.random() * 1200).toFixed(2),
    ListUnitPrice: (Math.random() * 12).toFixed(4),
    PricingCategory: 'On-Demand',
    PricingQuantity: (Math.random() * 100).toFixed(2),
    PricingUnit: 'Hours',
    ProviderName: 'Microsoft',
    PublisherName: 'Microsoft',
    Region: regions[i % regions.length],
    ResourceId: `/subscriptions/sub-${i}/resourceGroups/rg-${i}/providers/Microsoft.Compute/virtualMachines/vm-${i}`,
    ResourceName: `vm-prod-${i}`,
    ResourceType: 'Microsoft.Compute/virtualMachines',
    ServiceCategory: 'Compute',
    ServiceName: services[i % services.length],
    SkuId: `sku-${i}`,
    SkuPriceId: `price-${i}`,
    SubAccountId: `sub-${Math.floor(i / 30)}`,
    SubAccountName: `Subscription ${Math.floor(i / 30) + 1}`,
    Tags: JSON.stringify({ Environment: i % 2 === 0 ? 'Production' : 'Development', Team: `Team-${i % 3}` }),
  }));

  const mockTableInfo = {
    rowCount: 150,
    columnCount: mockColumns.length,
    columns: mockColumns,
    preview: mockData,
  };

  // Use mock data if no real data is loaded
  const activeTableInfo = tableInfo || mockTableInfo;
  const isUsingMockData = !tableInfo;
  
  // Initialize selected columns with default set
  const columns = activeTableInfo?.columns || [];
  
  if (selectedColumns.length === 0 && columns.length > 0) {
    const defaultColumns = [
      'ChargePeriodStart',
      'ServiceName', 
      'ResourceName',
      'ChargeCategory',
      'EffectiveCost',
      'ConsumedQuantity',
      'Region',
    ];
    
    const initialCols = columns
      .filter(col => defaultColumns.includes(col.name))
      .map(col => col.name);
    
    if (initialCols.length > 0) {
      setSelectedColumns(initialCols);
    } else {
      // If no default columns found, select first 7
      setSelectedColumns(columns.slice(0, 7).map(c => c.name));
    }
  }

  const data = activeTableInfo.preview || [];
  const displayData = filteredData.length > 0 ? filteredData : data;
  
  const visibleColumns = columns.filter(col => selectedColumns.includes(col.name));
  
  const totalPages = Math.ceil(displayData.length / rowsPerPage);
  const paginatedData = displayData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );
  
  // Reset to page 1 when filters change
  const handleFilterChange = (filtered: any[]) => {
    setFilteredData(filtered);
    setCurrentPage(1);
  };
  
  const toggleColumn = (columnName: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnName)
        ? prev.filter(c => c !== columnName)
        : [...prev, columnName]
    );
  };
  
  const selectAllColumns = () => {
    setSelectedColumns(columns.map(c => c.name));
  };
  
  const deselectAllColumns = () => {
    setSelectedColumns([]);
  };

  const formatValue = (value: any, columnName: string) => {
    if (value === null || value === undefined) return '-';
    
    if (columnName.toLowerCase().includes('cost') || columnName.toLowerCase().includes('amount')) {
      try {
        // Handle large numbers safely
        const numValue = typeof value === 'bigint' ? Number(value) : parseFloat(value);
        if (isNaN(numValue)) return String(value);
        return formatCurrency(numValue);
      } catch {
        return String(value);
      }
    }
    
    if (columnName.toLowerCase().includes('date')) {
      try {
        const date = new Date(value);
        if (isNaN(date.getTime())) return String(value);
        return date.toLocaleDateString();
      } catch {
        return String(value);
      }
    }
    
    // Handle very large numbers or IDs as strings
    if (typeof value === 'bigint' || (typeof value === 'number' && !Number.isSafeInteger(value))) {
      return String(value);
    }
    
    return String(value);
  };

  return (
    <div className="space-y-6">
      {/* Demo Mode Banner */}
      {isUsingMockData && (
        <Card className="bg-amber-500/10 border border-amber-500/50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
            <div>
              <Text className="text-amber-400 font-semibold">Demo Mode</Text>
              <Text className="text-gray-400 text-sm">Upload your FOCUS file to view real data</Text>
            </div>
          </div>
        </Card>
      )}

      {/* Header with Filters and Column Selector */}
      <div className="flex items-start justify-between">
        <div>
          <Title className="text-white text-2xl mb-2">Details</Title>
          <Text className="text-gray-400">
            View and manage all cost records from your FOCUS file
          </Text>
        </div>
        <div className="flex gap-2">
          <Filters 
            columns={columns}
            data={data}
            onFilterChange={handleFilterChange}
          />
          <button
            onClick={() => setShowColumnSelector(!showColumnSelector)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-300" />
            <Text className="text-gray-300">Columns ({selectedColumns.length})</Text>
          </button>
        </div>
      </div>

      {/* Column Selector Dropdown */}
      {showColumnSelector && (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <Title className="text-white">Select Columns</Title>
            <div className="flex gap-2">
              <button
                onClick={selectAllColumns}
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                Select All
              </button>
              <span className="text-gray-600">|</span>
              <button
                onClick={deselectAllColumns}
                className="text-sm text-gray-400 hover:text-gray-300"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-64 overflow-y-auto">
            {columns.map((col) => (
              <label
                key={col.name}
                className="flex items-center gap-2 p-2 rounded hover:bg-gray-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedColumns.includes(col.name)}
                  onChange={() => toggleColumn(col.name)}
                  className="rounded border-gray-600"
                />
                <Text className="text-sm text-gray-300">{col.name}</Text>
              </label>
            ))}
          </div>
        </Card>
      )}

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {visibleColumns.map((col) => (
                  <th
                    key={col.name}
                    className="text-left px-4 py-3 text-sm font-semibold text-gray-300 whitespace-nowrap"
                  >
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, idx) => (
                  <tr
                    key={idx}
                    onClick={() => setSelectedRow(row)}
                    className="border-b border-gray-800/50 hover:bg-gray-800/30 cursor-pointer transition-colors group"
                  >
                    {visibleColumns.map((col) => (
                      <td
                        key={col.name}
                        className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap"
                      >
                        {formatValue(row[col.name], col.name)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={visibleColumns.length}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t border-gray-800">
          <Text className="text-gray-400 text-sm">
            Showing <span className="text-white font-medium">{((currentPage - 1) * rowsPerPage) + 1}</span> to{' '}
            <span className="text-white font-medium">{Math.min(currentPage * rowsPerPage, displayData.length)}</span> of{' '}
            <span className="text-white font-medium">{displayData.length}</span> records
            {displayData.length !== data.length && (
              <span className="text-blue-400"> (filtered from {data.length})</span>
            )}
          </Text>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <Text className="text-gray-400 text-sm px-2">
              Page <span className="text-white font-medium">{currentPage}</span> of{' '}
              <span className="text-white font-medium">{totalPages}</span>
            </Text>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Detail Drawer */}
      {selectedRow && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={() => setSelectedRow(null)}
          />
          
          {/* Drawer */}
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-[#0B1120] border-l border-gray-800 shadow-2xl overflow-hidden flex flex-col animate-slideIn">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <Title className="text-white text-xl">Record Details</Title>
              <button
                onClick={() => setSelectedRow(null)}
                className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
                aria-label="Close drawer"
              >
                <XMarkIcon className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Key Information Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {columns.slice(0, 6).map((col) => (
                    <div key={col.name} className="space-y-1">
                      <Text className="text-gray-500 text-xs font-medium uppercase tracking-wider">
                        {col.name}
                      </Text>
                      <Text className="text-white text-base font-medium">
                        {formatValue(selectedRow[col.name], col.name)}
                      </Text>
                    </div>
                  ))}
                </div>
                
                {/* All Fields Section */}
                <div className="pt-6 border-t border-gray-800">
                  <Text className="text-gray-400 text-sm font-semibold mb-4">All Fields</Text>
                  <div className="space-y-3">
                    {columns.map((col) => (
                      <div key={col.name} className="flex justify-between items-start py-2 border-b border-gray-800/50">
                        <Text className="text-gray-500 text-sm w-1/3">{col.name}</Text>
                        <Text className="text-gray-300 text-sm w-2/3 text-right break-words">
                          {formatValue(selectedRow[col.name], col.name)}
                        </Text>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-6 border-t border-gray-800 bg-gray-900/50">
              <button
                onClick={() => setSelectedRow(null)}
                className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
