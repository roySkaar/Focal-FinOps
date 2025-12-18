'use client';

import { useCallback } from 'react';
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { Card } from '@tremor/react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function FileUpload({ onFileSelect, isLoading }: FileUploadProps) {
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

  return (
    <Card className="max-w-2xl mx-auto">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
          isLoading
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-gray-600 hover:border-blue-500 hover:bg-blue-500/5 cursor-pointer'
        }`}
      >
        <ArrowUpTrayIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        
        {isLoading ? (
          <div>
            <p className="text-lg font-medium text-white mb-2">Processing File...</p>
            <p className="text-sm text-gray-400">Loading data into Engine</p>
          </div>
        ) : (
          <div>
            <p className="text-lg font-medium text-white mb-2">
              Drop your FOCUS file here
            </p>
            <p className="text-sm text-gray-400 mb-4">
              Supports CSV and Parquet formats
            </p>
            <label className="inline-block">
              <input
                type="file"
                accept=".csv,.parquet,.pq"
                onChange={handleFileInput}
                className="hidden"
                disabled={isLoading}
              />
              <span className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                Browse Files
              </span>
            </label>
          </div>
        )}
      </div>
    </Card>
  );
}
