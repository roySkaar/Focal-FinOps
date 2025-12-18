'use client';

import { Card, Title, Text, Badge } from '@tremor/react';
import { 
  ChartBarIcon, 
  DocumentChartBarIcon,
  ClockIcon,
  Cog6ToothIcon,
  ArrowUpTrayIcon 
} from '@heroicons/react/24/outline';

interface SidebarProps {
  tableInfo: { rowCount: number; columnCount: number } | null;
  onNavigate: (view: 'upload' | 'queries' | 'results') => void;
  currentView: 'upload' | 'queries' | 'results';
  hasResults: boolean;
}

export default function Sidebar({ tableInfo, onNavigate, currentView, hasResults }: SidebarProps) {
  const navItems = [
    {
      id: 'upload' as const,
      label: 'Upload Data',
      icon: ArrowUpTrayIcon,
      disabled: false,
    },
    {
      id: 'queries' as const,
      label: 'Query Library',
      icon: DocumentChartBarIcon,
      disabled: !tableInfo,
    },
    {
      id: 'results' as const,
      label: 'Results',
      icon: ChartBarIcon,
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
      <div className="mt-auto w-full px-3 space-y-4">
        {/* Data Status */}
        {tableInfo && (
          <div className="bg-gray-900/50 rounded-lg p-3 text-center">
            <Text className="text-xs text-gray-500 mb-2">Dataset</Text>
            <Text className="text-white text-sm font-semibold">
              {tableInfo.rowCount.toLocaleString()}
            </Text>
            <Text className="text-gray-500 text-xs">rows</Text>
          </div>
        )}
        
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-gray-700 flex items-center justify-center mb-2 mx-auto">
            <span className="text-white font-bold text-sm">N</span>
          </div>
          <Text className="text-xs text-gray-500 whitespace-nowrap">
            Local-First<br/>Analytics
          </Text>
        </div>
      </div>
    </aside>
  );
}
