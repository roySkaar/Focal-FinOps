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

      // Create table based on file type with proper type casting
      const tableName = 'focus_data';
      if (fileType === 'parquet') {
        await conn.query(`CREATE OR REPLACE TABLE ${tableName} AS SELECT * FROM read_parquet('${fileName}')`);
      } else {
        // First, read the CSV to inspect columns
        const tempResult = await conn.query(`SELECT * FROM read_csv_auto('${fileName}', header=true, auto_detect=true) LIMIT 0`);
        const tempColumns = tempResult.schema.fields.map((f: any) => f.name);
        
        // Define FOCUS numeric columns that should be DOUBLE
        const numericColumns = [
          'BilledCost', 'EffectiveCost', 'UnblendedCost', 'ListCost', 
          'ListUnitPrice', 'ContractedCost', 'ContractedUnitPrice',
          'PricingQuantity', 'UsageQuantity'
        ];
        
        // Build SELECT statement with type casts
        const selectColumns = tempColumns.map((col: string) => {
          const colLower = col.toLowerCase();
          // Cast known numeric columns AND any column with cost/price/quantity/usage/amount in name
          if (numericColumns.includes(col) || 
              colLower.includes('cost') || 
              colLower.includes('price') || 
              colLower.includes('quantity') || 
              colLower.includes('usage') ||
              colLower.includes('amount') ||
              colLower.includes('savings')) {
            return `TRY_CAST("${col}" AS DOUBLE) as "${col}"`;
          }
          return `"${col}"`;
        }).join(',\n            ');
        
        console.log(`📊 Loading CSV with ${tempColumns.length} columns, casting numeric columns...`);
        
        await conn.query(`
          CREATE OR REPLACE TABLE ${tableName} AS 
          SELECT 
            ${selectColumns}
          FROM read_csv_auto('${fileName}', header=true, auto_detect=true)
        `);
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
