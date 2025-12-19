'use client';

import { useCallback } from 'react';
import { Card, Title, Text, Badge } from '@tremor/react';
import { 
  ChartBarIcon, 
  DocumentChartBarIcon,
  ClockIcon,
  Cog6ToothIcon,
  ArrowUpTrayIcon,
  DocumentTextIcon 
} from '@heroicons/react/24/outline';

interface SidebarProps {
  tableInfo: { 
    rowCount: number; 
    columnCount: number;
    columns?: { name: string; type: string }[];
    preview?: any[];
  } | null;
  onNavigate: (view: 'dashboard' | 'details' | 'queries' | 'results') => void;
  currentView: 'dashboard' | 'details' | 'queries' | 'results';
  hasResults: boolean;
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function Sidebar({ tableInfo, onNavigate, currentView, hasResults, onFileSelect, isLoading }: SidebarProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      const files = e.dataTransfer.files;
      if (files && files[0]) {
        const file = files[0];
        const validExtensions = ['.csv', '.parquet', '.pq'];
        const isValid = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
        
        if (isValid) {
          onFileSelect(file);
        } else {
          alert('Please upload a CSV or Parquet file');
        }
      }
    },
    [onFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files[0]) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  const navItems = [
    {
      id: 'dashboard' as const,
      label: 'Dashboard',
      icon: ChartBarIcon,
      disabled: false,
    },
    {
      id: 'details' as const,
      label: 'Details',
      icon: DocumentTextIcon,
      disabled: !tableInfo,
    },
    {
      id: 'queries' as const,
      label: 'Queries',
      icon: DocumentChartBarIcon,
      disabled: !tableInfo,
    },
    {
      id: 'results' as const,
      label: 'Results',
      icon: ArrowUpTrayIcon,
      disabled: !hasResults,
    },
  ];

  return (
    <aside className="w-24 h-screen bg-[#0B1120] border-r border-gray-800/50 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-8">
        <Title className="text-white text-lg font-bold">Focal</Title>
      </div>

      {/* Navigation */}
      <nav className="flex-1 w-full px-3 space-y-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const isDisabled = item.disabled;

          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && onNavigate(item.id)}
              disabled={isDisabled}
              className={`
                w-full flex flex-col items-center gap-2 p-4 rounded-xl transition-all
                ${isActive 
                  ? 'bg-white text-black' 
                  : isDisabled 
                    ? 'text-gray-600 opacity-40 cursor-not-allowed' 
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <Icon className="w-8 h-8" />
              <span className="text-xs font-medium text-center leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto w-full px-3 space-y-3">
        {/* Mini File Upload */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={`border-2 border-dashed rounded-lg p-3 text-center transition-colors ${
            isLoading
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-gray-700 hover:border-blue-500 hover:bg-blue-500/5 cursor-pointer'
          }`}
        >
          {isLoading ? (
            <div className="animate-pulse">
              <ArrowUpTrayIcon className="w-6 h-6 mx-auto text-blue-400" />
              <Text className="text-[10px] text-blue-400 mt-1">Loading...</Text>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <input
                type="file"
                accept=".csv,.parquet,.pq"
                onChange={handleFileInput}
                className="hidden"
                disabled={isLoading}
              />
              <ArrowUpTrayIcon className="w-6 h-6 mx-auto text-gray-400" />
              <Text className="text-[10px] text-gray-400 mt-1">Drop File</Text>
            </label>
          )}
        </div>

        {/* Data Status */}
        {tableInfo && (
          <div className="bg-gray-900/50 rounded-lg p-2 text-center">
            <Text className="text-[10px] text-gray-500">Dataset</Text>
            <Text className="text-white text-xs font-semibold">
              {tableInfo.rowCount.toLocaleString()}
            </Text>
            <Text className="text-gray-500 text-[10px]">rows</Text>
          </div>
        )}
        
        <div className="text-center pb-2">
          <div className="w-8 h-8 rounded-full border-2 border-gray-700 flex items-center justify-center mx-auto">
            <span className="text-white font-bold text-xs">F</span>
          </div>
          <Text className="text-[10px] text-gray-500 mt-1">
            Focal
          </Text>
        </div>
      </div>
    </aside>
  );
}
