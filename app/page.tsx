'use client';

import { useEffect, useState } from 'react';
import { initDuckDB } from './lib/duckdb';
import { Card, Metric, Text, Title } from "@tremor/react";
import FileUpload from './components/FileUpload';
import TablePreview from './components/TablePreview';
import QueryLibrary from './components/QueryLibrary';
import QueryResults from './components/QueryResults';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DetailsView from './components/DetailsView';
import { useDuckDB } from './engine/hooks/useDuckDB';
import { useQueryRunner } from './engine/hooks/useQueryRunner';
import type { QueryTemplate } from './engine/queries';

type View = 'dashboard' | 'details' | 'queries';

export default function Home() {
  const [engineStatus, setEngineStatus] = useState("Initializing Engine...");
  const { loadFile, isLoading, error, tableInfo } = useDuckDB();
  const { runQuery, isRunning, error: queryError, result, clearResults } = useQueryRunner();
  const [selectedQuery, setSelectedQuery] = useState<QueryTemplate | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');

  useEffect(() => {
    const boot = async () => {
      try {
        const db = await initDuckDB();
        const conn = await db.connect();
        const result = await conn.query(`SELECT 'Focal Engine Online' as status`);
        setEngineStatus(result.toArray()[0].status);
        await conn.close();
      } catch (e) {
        console.error(e);
        setEngineStatus("Engine Failure");
      }
    };
    boot();
  }, []);

  // Keep on dashboard after file load to show the data
  // User can manually navigate to queries if needed

  const handleQuerySelect = async (query: QueryTemplate) => {
    setSelectedQuery(query);
    await runQuery(query);
  };

  const handleCloseResults = () => {
    clearResults();
    setSelectedQuery(null);
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
  };

  return (
    <div className="flex h-screen bg-[#0B1120]">
      {/* Sidebar */}
      <Sidebar 
        tableInfo={tableInfo}
        onNavigate={handleNavigate}
        currentView={currentView}
        onFileSelect={loadFile}
        isLoading={isLoading}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-12 space-y-8">
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div>
              {error && (
                <Card className="bg-red-500/10 border border-red-500 mb-6">
                  <Text className="text-red-400">Error: {error}</Text>
                </Card>
              )}
              <Dashboard tableInfo={tableInfo} isLoading={isLoading} />
            </div>
          )}

          {/* Details View */}
          {currentView === 'details' && (
            <DetailsView tableInfo={tableInfo} />
          )}

          {/* Queries View */}
          {currentView === 'queries' && (
            <div className="space-y-6">
              {!tableInfo && (
                <Card className="bg-amber-500/10 border border-amber-500/50">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
                    <div>
                      <Text className="text-amber-400 font-semibold">Demo Mode - Queries require uploaded data</Text>
                      <Text className="text-gray-400 text-sm">Upload your FOCUS file to execute queries</Text>
                    </div>
                  </div>
                </Card>
              )}

              {tableInfo && (
                <TablePreview
                  rowCount={tableInfo.rowCount}
                  columnCount={tableInfo.columnCount}
                  columns={tableInfo.columns}
                  preview={tableInfo.preview}
                />
              )}

              <QueryLibrary onSelectQuery={handleQuerySelect} isRunning={isRunning} hasData={!!tableInfo} />

              {queryError && (
                <Card className="bg-red-500/10 border border-red-500">
                  <Text className="text-red-400">Query Error: {queryError}</Text>
                </Card>
              )}
            </div>
          )}

          {/* Query Results Side Panel */}
          {result && selectedQuery && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-end" onClick={handleCloseResults}>
              <div 
                className="w-full max-w-4xl h-full bg-[#0B1120] shadow-2xl overflow-auto animate-slideIn"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-8">
                  <QueryResults
                    query={selectedQuery}
                    result={result}
                    onClose={handleCloseResults}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
