'use client';

import { useState } from 'react';
import { Card, Title, Text, Badge, TextInput } from '@tremor/react';
import { MagnifyingGlassIcon, PlayIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { QUERY_LIBRARY, QUERY_CATEGORIES, type QueryTemplate, type QueryCategory } from '../engine/queries';

interface QueryLibraryProps {
  onSelectQuery: (query: QueryTemplate) => void;
  isRunning?: boolean;
  hasData?: boolean;
}

export default function QueryLibrary({ onSelectQuery, isRunning, hasData = false }: QueryLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<QueryCategory | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredQueries = QUERY_LIBRARY.filter(query => {
    const matchesCategory = selectedCategory === 'All' || query.category === selectedCategory;
    const matchesSearch = 
      query.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      query.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Group queries by category for "All" view
  const groupedQueries = selectedCategory === 'All' 
    ? QUERY_CATEGORIES.map(category => ({
        category,
        queries: filteredQueries.filter(q => q.category === category)
      })).filter(group => group.queries.length > 0)
    : null;

  return (
    <div className="space-y-6">
      <Card>
        <Title>Query Library</Title>
        <Text className="mt-2 mb-4">
          Pre-built FOCUS SQL queries for common FinOps use cases
        </Text>

        {/* Search */}
        <div className="mb-4">
          <TextInput
            icon={MagnifyingGlassIcon}
            placeholder="Search queries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Badge
            color={selectedCategory === 'All' ? 'blue' : 'gray'}
            size="lg"
            className="cursor-pointer"
            onClick={() => setSelectedCategory('All')}
          >
            All ({QUERY_LIBRARY.length})
          </Badge>
          {QUERY_CATEGORIES.map((category) => {
            const count = QUERY_LIBRARY.filter(q => q.category === category).length;
            return (
              <Badge
                key={category}
                color={selectedCategory === category ? 'blue' : 'gray'}
                size="lg"
                className="cursor-pointer"
                onClick={() => setSelectedCategory(category)}
              >
                {category} ({count})
              </Badge>
            );
          })}
        </div>

        {/* Query List */}
        {filteredQueries.length === 0 ? (
          <Text className="text-center text-gray-400 py-8">
            No queries found. Try a different search or category.
          </Text>
        ) : groupedQueries ? (
          // Grouped view for "All" category
          <div className="space-y-8">
            {groupedQueries.map((group) => (
              <div key={group.category} className="space-y-3">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
                  <div className="flex items-center gap-2">
                    <Badge color="indigo" size="lg">
                      {group.category}
                    </Badge>
                    <Text className="text-gray-500 text-sm">
                      {group.queries.length} {group.queries.length === 1 ? 'query' : 'queries'}
                    </Text>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
                </div>
                {group.queries.map((query) => (
                  <Card
                    key={query.id}
                    className={`transition-colors ${
                      hasData && !isRunning 
                        ? 'cursor-pointer hover:bg-gray-800' 
                        : 'cursor-not-allowed opacity-60'
                    }`}
                    decoration="left"
                    decorationColor={query.isPro ? "amber" : "blue"}
                    onClick={() => hasData && !isRunning && onSelectQuery(query)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Text className="font-semibold text-white">{query.name}</Text>
                          <Badge color="gray" size="xs">
                            v{query.focusVersion}
                          </Badge>
                          {query.isPro && (
                            <Badge color="amber" size="xs" icon={LockClosedIcon}>
                              Pro
                            </Badge>
                          )}
                        </div>
                        <Text className="text-gray-400 text-sm mb-2">
                          {query.description}
                        </Text>
                        {query.isPro && (
                          <Text className="text-xs text-amber-400">
                            Requires multi-month data
                          </Text>
                        )}
                      </div>
                      <div className="ml-4 p-2 text-blue-400">
                        <PlayIcon className="w-5 h-5" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ))}
          </div>
        ) : (
          // Ungrouped view for specific categories
          <div className="space-y-3">
            {filteredQueries.map((query) => (
              <Card
                key={query.id}
                className={`transition-colors ${
                  hasData && !isRunning 
                    ? 'cursor-pointer hover:bg-gray-800' 
                    : 'cursor-not-allowed opacity-60'
                }`}
                decoration="left"
                decorationColor={query.isPro ? "amber" : "blue"}
                onClick={() => hasData && !isRunning && onSelectQuery(query)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Text className="font-semibold text-white">{query.name}</Text>
                      <Badge color="gray" size="xs">
                        v{query.focusVersion}
                      </Badge>
                      {query.isPro && (
                        <Badge color="amber" size="xs" icon={LockClosedIcon}>
                          Pro
                        </Badge>
                      )}
                    </div>
                    <Text className="text-gray-400 text-sm mb-2">
                      {query.description}
                    </Text>
                    <div className="flex items-center gap-2">
                      <Badge color="indigo" size="sm">
                        {query.category}
                      </Badge>
                      {query.isPro && (
                        <Text className="text-xs text-amber-400">
                          Requires multi-month data
                        </Text>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 p-2 text-blue-400">
                    <PlayIcon className="w-5 h-5" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
