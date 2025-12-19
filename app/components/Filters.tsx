'use client';

import { useState } from 'react';
import { Text } from '@tremor/react';
import { 
  FunnelIcon,
  XMarkIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  CloudIcon
} from '@heroicons/react/24/outline';

interface FiltersProps {
  columns: { name: string; type: string }[];
  data: any[];
  onFilterChange: (filteredData: any[]) => void;
}

export default function Filters({ columns, data, onFilterChange }: FiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [costRange, setCostRange] = useState<{ min: string; max: string }>({ min: '', max: '' });
  const [searchTerm, setSearchTerm] = useState('');

  // Get unique services
  const serviceColumn = columns.find(col => 
    col.name.toLowerCase().includes('service') || col.name.toLowerCase().includes('resourcetype')
  );
  const uniqueServices = serviceColumn 
    ? [...new Set(data.map(row => row[serviceColumn.name]).filter(Boolean))]
    : [];

  // Get cost column
  const costColumn = columns.find(col => 
    col.name.toLowerCase().includes('cost') || col.name.toLowerCase().includes('amount')
  );

  // Get date column
  const dateColumn = columns.find(col => 
    col.name.toLowerCase().includes('date') || col.name.toLowerCase().includes('time')
  );

  const applyFilters = () => {
    let filtered = [...data];

    // Date filter
    if (dateRange.start && dateColumn) {
      filtered = filtered.filter(row => {
        const rowDate = new Date(row[dateColumn.name]);
        return rowDate >= new Date(dateRange.start);
      });
    }
    if (dateRange.end && dateColumn) {
      filtered = filtered.filter(row => {
        const rowDate = new Date(row[dateColumn.name]);
        return rowDate <= new Date(dateRange.end);
      });
    }

    // Service filter
    if (selectedServices.length > 0 && serviceColumn) {
      filtered = filtered.filter(row => 
        selectedServices.includes(row[serviceColumn.name])
      );
    }

    // Cost filter
    if (costRange.min && costColumn) {
      filtered = filtered.filter(row => 
        Number(row[costColumn.name]) >= Number(costRange.min)
      );
    }
    if (costRange.max && costColumn) {
      filtered = filtered.filter(row => 
        Number(row[costColumn.name]) <= Number(costRange.max)
      );
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    onFilterChange(filtered);
  };

  const resetFilters = () => {
    setDateRange({ start: '', end: '' });
    setSelectedServices([]);
    setCostRange({ min: '', max: '' });
    setSearchTerm('');
    onFilterChange(data);
  };

  const toggleService = (service: string) => {
    setSelectedServices(prev =>
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  const activeFilterCount = 
    (dateRange.start || dateRange.end ? 1 : 0) +
    (selectedServices.length > 0 ? 1 : 0) +
    (costRange.min || costRange.max ? 1 : 0) +
    (searchTerm ? 1 : 0);

  return (
    <div className="relative">
      {/* Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
      >
        <FunnelIcon className="w-5 h-5 text-gray-300" />
        <Text className="text-gray-300">
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </Text>
      </button>

      {/* Filter Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Panel */}
          <div className="absolute right-0 mt-2 w-96 bg-[#0B1120] border border-gray-800 rounded-lg shadow-2xl z-50 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <Text className="text-white font-semibold text-lg">Filters</Text>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-800 rounded"
              >
                <XMarkIcon className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Search
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search all fields..."
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Date Range */}
            {dateColumn && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <label className="block text-sm font-medium text-gray-400">
                    Date Range
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Text className="text-xs text-gray-500 mb-1">From</Text>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <Text className="text-xs text-gray-500 mb-1">To</Text>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Service Filter */}
            {serviceColumn && uniqueServices.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CloudIcon className="w-4 h-4 text-gray-400" />
                  <label className="block text-sm font-medium text-gray-400">
                    Services ({selectedServices.length} selected)
                  </label>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2 border border-gray-800 rounded-lg p-3 bg-gray-900">
                  {uniqueServices.slice(0, 20).map((service) => (
                    <label
                      key={String(service)}
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 p-1 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={selectedServices.includes(String(service))}
                        onChange={() => toggleService(String(service))}
                        className="rounded border-gray-600"
                      />
                      <Text className="text-sm text-gray-300">{String(service)}</Text>
                    </label>
                  ))}
                  {uniqueServices.length > 20 && (
                    <Text className="text-xs text-gray-500 italic">
                      +{uniqueServices.length - 20} more services
                    </Text>
                  )}
                </div>
              </div>
            )}

            {/* Cost Range */}
            {costColumn && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                  <label className="block text-sm font-medium text-gray-400">
                    Cost Range
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Text className="text-xs text-gray-500 mb-1">Min</Text>
                    <input
                      type="number"
                      value={costRange.min}
                      onChange={(e) => setCostRange(prev => ({ ...prev, min: e.target.value }))}
                      placeholder="0"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <Text className="text-xs text-gray-500 mb-1">Max</Text>
                    <input
                      type="number"
                      value={costRange.max}
                      onChange={(e) => setCostRange(prev => ({ ...prev, max: e.target.value }))}
                      placeholder="999999"
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4 border-t border-gray-800">
              <button
                onClick={resetFilters}
                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => {
                  applyFilters();
                  setIsOpen(false);
                }}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
