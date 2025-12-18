'use client';

import { useState, useCallback } from 'react';
import { initDuckDB } from '../../lib/duckdb';
import * as duckdb from '@duckdb/duckdb-wasm';

interface TableInfo {
  rowCount: number;
  columnCount: number;
  columns: { name: string; type: string }[];
  preview: any[];
}

export function useDuckDB() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tableInfo, setTableInfo] = useState<TableInfo | null>(null);

  const loadFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setTableInfo(null);

    try {
      // Initialize DuckDB
      const db = await initDuckDB();
      const conn = await db.connect();

      // Register the file with DuckDB
      const fileName = file.name;
      const fileType = fileName.toLowerCase().endsWith('.parquet') || fileName.toLowerCase().endsWith('.pq') 
        ? 'parquet' 
        : 'csv';

      await db.registerFileHandle(
        fileName,
        file,
        duckdb.DuckDBDataProtocol.BROWSER_FILEREADER,
        true
      );

      // Create table based on file type
      const tableName = 'focus_data';
      if (fileType === 'parquet') {
        await conn.query(`CREATE OR REPLACE TABLE ${tableName} AS SELECT * FROM read_parquet('${fileName}')`);
      } else {
        await conn.query(`CREATE OR REPLACE TABLE ${tableName} AS SELECT * FROM read_csv_auto('${fileName}')`);
      }

      // Get table info
      const countResult = await conn.query(`SELECT COUNT(*) as count FROM ${tableName}`);
      const rowCount = countResult.toArray()[0].count;

      const schemaResult = await conn.query(`DESCRIBE ${tableName}`);
      const columns = schemaResult.toArray().map((col: any) => ({
        name: col.column_name,
        type: col.column_type,
      }));

      const previewResult = await conn.query(`SELECT * FROM ${tableName} LIMIT 10`);
      const preview = previewResult.toArray();

      setTableInfo({
        rowCount: Number(rowCount),
        columnCount: columns.length,
        columns,
        preview,
      });

      await conn.close();
    } catch (err) {
      console.error('Error loading file:', err);
      setError(err instanceof Error ? err.message : 'Failed to load file');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { loadFile, isLoading, error, tableInfo };
}
