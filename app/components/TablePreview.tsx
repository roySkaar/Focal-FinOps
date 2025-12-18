'use client';

import { Card, Title, Text, Table, TableHead, TableRow, TableHeaderCell, TableBody, TableCell, Badge } from '@tremor/react';

interface Column {
  name: string;
  type: string;
}

interface TablePreviewProps {
  rowCount: number;
  columnCount: number;
  columns: Column[];
  preview: any[];
}

export default function TablePreview({ rowCount, columnCount, columns, preview }: TablePreviewProps) {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card decoration="top" decorationColor="blue">
          <Text>Total Rows</Text>
          <Title>{rowCount.toLocaleString()}</Title>
        </Card>
        <Card decoration="top" decorationColor="green">
          <Text>Columns</Text>
          <Title>{columnCount}</Title>
        </Card>
        <Card decoration="top" decorationColor="purple">
          <Text>Status</Text>
          <Title>Loaded</Title>
        </Card>
      </div>

      {/* Schema Info */}
      <Card>
        <Title className="mb-4">Schema</Title>
        <div className="flex flex-wrap gap-2">
          {columns.slice(0, 10).map((col, idx) => (
            <Badge key={idx} color="blue" size="lg">
              {col.name}: {col.type}
            </Badge>
          ))}
          {columns.length > 10 && (
            <Badge color="gray" size="lg">
              +{columns.length - 10} more
            </Badge>
          )}
        </div>
      </Card>

      {/* Data Preview */}
      <Card>
        <Title className="mb-4">Data Preview (First 10 Rows)</Title>
        <div className="overflow-x-auto">
          <Table>
            <TableHead>
              <TableRow>
                {columns.slice(0, 8).map((col, idx) => (
                  <TableHeaderCell key={idx}>{col.name}</TableHeaderCell>
                ))}
                {columns.length > 8 && <TableHeaderCell>...</TableHeaderCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {preview.map((row, rowIdx) => (
                <TableRow key={rowIdx}>
                  {columns.slice(0, 8).map((col, colIdx) => (
                    <TableCell key={colIdx}>
                      {row[col.name]?.toString() || 'null'}
                    </TableCell>
                  ))}
                  {columns.length > 8 && <TableCell>...</TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
