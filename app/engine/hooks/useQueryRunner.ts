'use client';

import { useState, useCallback } from 'react';
import { initDuckDB } from '../../lib/duckdb';
import type { QueryTemplate } from '../queries';

export interface QueryResult {
  columns: string[];
  rows: any[];
  rowCount: number;
  executionTime: number;
}

export function useQueryRunner() {
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QueryResult | null>(null);

  const runQuery = useCallback(async (query: QueryTemplate | string) => {
    setIsRunning(true);
    setError(null);
    setResult(null);

    const sql = typeof query === 'string' ? query : query.sql;
    const startTime = performance.now();

    try {
      const db = await initDuckDB();
      const conn = await db.connect();

      const queryResult = await conn.query(sql);
      const data = queryResult.toArray();
      
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      // Extract column names
      const columns = data.length > 0 ? Object.keys(data[0]) : [];

      setResult({
        columns,
        rows: data,
        rowCount: data.length,
        executionTime,
      });

      await conn.close();
    } catch (err) {
      console.error('Query execution error:', err);
      setError(err instanceof Error ? err.message : 'Query failed');
    } finally {
      setIsRunning(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    runQuery,
    clearResults,
    isRunning,
    error,
    result,
  };
}
