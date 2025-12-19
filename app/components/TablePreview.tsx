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
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <Title className="text-white text-2xl mb-2">Dataset Overview</Title>
          <Text className="text-gray-400">
            {rowCount.toLocaleString()} records across {columnCount} columns
          </Text>
        </div>
        <Badge color="green" size="lg">
          Ready
        </Badge>
      </div>
    </Card>
  );
}
