'use client';

import { useEffect, useState } from 'react';
import { initDuckDB } from './lib/duckdb';
import { Card, Metric, Text, Title } from "@tremor/react";
import FileUpload from './components/FileUpload';
import TablePreview from './components/TablePreview';
import QueryLibrary from './components/QueryLibrary';
import QueryResults from './components/QueryResults';
import Sidebar from './components/Sidebar';
import { useDuckDB } from './engine/hooks/useDuckDB';
import { useQueryRunner } from './engine/hooks/useQueryRunner';
import type { QueryTemplate } from './engine/queries';

type View = 'upload' | 'queries' | 'results';

export default function Home() {
  const [engineStatus, setEngineStatus] = useState("Initializing Engine...");
  const { loadFile, isLoading, error, tableInfo } = useDuckDB();
  const { runQuery, isRunning, error: queryError, result, clearResults } = useQueryRunner();
  const [selectedQuery, setSelectedQuery] = useState<QueryTemplate | null>(null);
  const [currentView, setCurrentView] = useState<View>('upload');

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

  // Auto-navigate to queries after file load
  useEffect(() => {
    if (tableInfo && currentView === 'upload') {
      setCurrentView('queries');
    }
  }, [tableInfo, currentView]);

  // Auto-navigate to results after query execution
  useEffect(() => {
    if (result) {
      setCurrentView('results');
    }
  }, [result]);

  const handleQuerySelect = async (query: QueryTemplate) => {
    setSelectedQuery(query);
    await runQuery(query);
  };

  const handleCloseResults = () => {
    clearResults();
    setSelectedQuery(null);
    setCurrentView('queries');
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
        hasResults={!!result}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-12 space-y-8">
          {/* Upload View */}
          {currentView === 'upload' && (
            <div className="h-full flex items-center justify-center">
              <div className="w-full max-w-4xl space-y-6">
                {/* Engine Status */}
                <div className="text-center">
                  <Text className="text-gray-500 text-sm mb-1">System Status</Text>
                  <Text className="text-white text-2xl font-semibold">
                    {engineStatus}
                  </Text>
                </div>

                {/* File Upload */}
                <FileUpload onFileSelect={loadFile} isLoading={isLoading} />
                {error && (
                  <Card className="bg-red-500/10 border border-red-500">
                    <Text className="text-red-400">Error: {error}</Text>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* Queries View */}
          {currentView === 'queries' && tableInfo && (
            <div className="space-y-6">

              <TablePreview
                rowCount={tableInfo.rowCount}
                columnCount={tableInfo.columnCount}
                columns={tableInfo.columns}
                preview={tableInfo.preview}
              />

              <QueryLibrary onSelectQuery={handleQuerySelect} isRunning={isRunning} />

              {queryError && (
                <Card className="bg-red-500/10 border border-red-500">
                  <Text className="text-red-400">Query Error: {queryError}</Text>
                </Card>
              )}
            </div>
          )}

          {/* Results View */}
          {currentView === 'results' && result && selectedQuery && (
            <QueryResults
              query={selectedQuery}
              result={result}
              onClose={handleCloseResults}
            />
          )}
        </div>
      </main>
    </div>
  );
}
