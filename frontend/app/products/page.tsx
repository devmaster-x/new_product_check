'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { getProducts, analyzeProduct, Product } from '@/lib/api';
import { formatSource, formatDate, getScoreBadgeColor, getSourceBadgeColor, truncate } from '@/lib/utils';
import { ExternalLink, Sparkles, TrendingUp, MessageCircle, RefreshCw, Filter } from 'lucide-react';
import Link from 'next/link';

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [analyzedFilter, setAnalyzedFilter] = useState<string>('all');
  const [minScore, setMinScore] = useState<number>(0);

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', sourceFilter, analyzedFilter, minScore],
    queryFn: async () => {
      const params: { limit: number; source?: string; analyzed?: number; min_score?: number } = { limit: 100 };
      if (sourceFilter !== 'all') params.source = sourceFilter;
      if (analyzedFilter === 'analyzed') params.analyzed = 1;
      if (analyzedFilter === 'pending') params.analyzed = 0;
      if (minScore > 0) params.min_score = minScore;
      
      const response = await getProducts(params);
      return response.data;
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: (productId: number) => analyzeProduct(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const handleAnalyze = (productId: number) => {
    analyzeMutation.mutate(productId);
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="mt-2 text-sm text-gray-600">
            Browse and analyze collected products
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Filter className="h-5 w-5 text-gray-400 mr-2" />
            <h2 className="text-lg font-medium text-gray-900">Filters</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="all">All Sources</option>
                <option value="product_hunt">Product Hunt</option>
                <option value="hacker_news">Hacker News</option>
                <option value="indie_hackers">Indie Hackers</option>
                <option value="github_trending">GitHub Trending</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={analyzedFilter}
                onChange={(e) => setAnalyzedFilter(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="all">All Products</option>
                <option value="analyzed">Analyzed</option>
                <option value="pending">Pending Analysis</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Score
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Products List */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : products && products.length > 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {products.map((product: Product) => (
                <li key={product.id}>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900 truncate">
                            {product.name}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSourceBadgeColor(product.source)}`}>
                            {formatSource(product.source)}
                          </span>
                          {product.analyzed === 1 && product.score > 0 && (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreBadgeColor(product.score)}`}>
                              Score: {product.score.toFixed(0)}
                            </span>
                          )}
                        </div>
                        
                        {product.tagline && (
                          <p className="text-sm text-gray-600 mb-2">{product.tagline}</p>
                        )}
                        
                        <p className="text-sm text-gray-500 mb-3">
                          {truncate(product.description, 200)}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            {product.upvotes} upvotes
                          </div>
                          <div className="flex items-center">
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {product.comments_count} comments
                          </div>
                          <span>{formatDate(product.launch_date)}</span>
                        </div>
                      </div>
                      
                      <div className="ml-4 flex-shrink-0 flex flex-col space-y-2">
                        {product.analyzed === 0 ? (
                          <button
                            onClick={() => handleAnalyze(product.id)}
                            disabled={analyzeMutation.isPending}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400"
                          >
                            <Sparkles className="h-4 w-4 mr-1" />
                            Analyze
                          </button>
                        ) : (
                          <Link
                            href={`/products/${product.id}`}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            View Details
                          </Link>
                        )}
                        
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Visit
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">No products found. Try adjusting your filters or collect new products.</p>
          </div>
        )}
      </div>
    </div>
  );
}
