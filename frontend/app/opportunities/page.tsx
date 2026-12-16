'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { getOpportunities, getProducts, generateOutreach, Opportunity, Product } from '@/lib/api';
import { getScoreBadgeColor, formatSource, formatDate } from '@/lib/utils';
import { Target, Mail, ExternalLink, TrendingUp, AlertCircle, Lightbulb, Wrench, RefreshCw } from 'lucide-react';

export default function OpportunitiesPage() {
  const queryClient = useQueryClient();
  const [minScore, setMinScore] = useState<number>(70);
  const [sortBy, setSortBy] = useState<'score' | 'analyzed_at'>('analyzed_at');

  const { data: opportunities, isLoading } = useQuery({
    queryKey: ['opportunities', minScore, sortBy],
    queryFn: async () => {
      const response = await getOpportunities({ min_score: minScore, limit: 50, sort_by: sortBy });
      return response.data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ['products-for-opportunities'],
    queryFn: async () => {
      const response = await getProducts({ limit: 1000 });
      return response.data;
    },
  });

  const generateMutation = useMutation({
    mutationFn: (opportunityId: number) => generateOutreach(opportunityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outreach'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const getProductForOpportunity = (productId: number): Product | undefined => {
    return products?.find((p: Product) => p.id === productId);
  };

  const handleGenerateOutreach = (opportunityId: number) => {
    generateMutation.mutate(opportunityId);
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Opportunities</h1>
          <p className="mt-2 text-sm text-gray-600">
            High-scoring product opportunities ready for outreach
          </p>
        </div>

        {/* Filter */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Score
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-64"
              />
              <span className="ml-3 text-sm text-gray-600">{minScore}+</span>
            </div>
            <div>
              <label htmlFor="sort-by" className="block text-sm font-medium text-gray-700 mb-1">
                Sort by
              </label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'score' | 'analyzed_at')}
                className="block w-48 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="analyzed_at">Analyzed Date (newest)</option>
                <option value="score">Score (highest)</option>
              </select>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                {opportunities?.length || 0}
              </p>
              <p className="text-sm text-gray-500">Opportunities</p>
            </div>
          </div>
        </div>

        {/* Opportunities List */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : opportunities && opportunities.length > 0 ? (
          <div className="space-y-6">
            {opportunities.map((opp: Opportunity) => {
              const product = getProductForOpportunity(opp.product_id);
              if (!product) return null;

              return (
                <div key={opp.id} className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {product.name}
                          </h3>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getScoreBadgeColor(opp.score)}`}>
                            Score: {opp.score.toFixed(0)}
                          </span>
                          {opp.is_fallback && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                              Fallback
                            </span>
                          )}
                          <span className="text-sm text-gray-500">
                            via {formatSource(product.source)}
                          </span>
                        </div>
                        {product.tagline && (
                          <p className="text-gray-600 mb-2">{product.tagline}</p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>{formatDate(product.launch_date)}</span>
                          <span>•</span>
                          <span>{product.upvotes} upvotes</span>
                          <span>•</span>
                          <span>{product.comments_count} comments</span>
                          {opp.created_at && (
                            <>
                              <span>•</span>
                              <span>Analyzed {formatDate(opp.created_at)}</span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => handleGenerateOutreach(opp.id)}
                          disabled={generateMutation.isPending}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
                        >
                          <Mail className="h-4 w-4 mr-2" />
                          Generate Outreach
                        </button>
                        
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Visit Site
                        </a>
                      </div>
                    </div>

                    {/* Scoring Breakdown */}
                    <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Freshness</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {opp.freshness_score.toFixed(0)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Stack Match</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {opp.stack_match_score.toFixed(0)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Pain Signals</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {opp.pain_score.toFixed(0)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Growth Stage</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {opp.growth_stage_score.toFixed(0)}
                        </p>
                      </div>
                    </div>

                    {/* Analysis Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {opp.pain_points && opp.pain_points.length > 0 && (
                        <div>
                          <div className="flex items-center mb-2">
                            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                            <h4 className="text-sm font-medium text-gray-900">Pain Points</h4>
                          </div>
                          <ul className="space-y-1">
                            {opp.pain_points.map((point, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start">
                                <span className="mr-2">•</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {opp.growth_opportunities && opp.growth_opportunities.length > 0 && (
                        <div>
                          <div className="flex items-center mb-2">
                            <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
                            <h4 className="text-sm font-medium text-gray-900">Opportunities</h4>
                          </div>
                          <ul className="space-y-1">
                            {opp.growth_opportunities.map((opportunity, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start">
                                <span className="mr-2">•</span>
                                <span>{opportunity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {opp.recommended_services && opp.recommended_services.length > 0 && (
                        <div>
                          <div className="flex items-center mb-2">
                            <Wrench className="h-5 w-5 text-blue-500 mr-2" />
                            <h4 className="text-sm font-medium text-gray-900">Services to Offer</h4>
                          </div>
                          <ul className="space-y-1">
                            {opp.recommended_services.map((service, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start">
                                <span className="mr-2">•</span>
                                <span>{service}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Outreach Angle */}
                    {opp.outreach_angle && (
                      <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
                        <div className="flex items-start">
                          <Lightbulb className="h-5 w-5 text-indigo-600 mr-2 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-medium text-indigo-900 mb-1">
                              Outreach Angle
                            </h4>
                            <p className="text-sm text-indigo-700">{opp.outreach_angle}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">
              No opportunities found. Try lowering the minimum score or analyze more products.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
