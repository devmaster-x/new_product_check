'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { StatCard } from '@/components/StatCard';
import { JobsPanel, useJobs } from '@/components/JobsPanel';
import { getDashboard, startCollectJob, startAnalyzeJob } from '@/lib/api';
import { Package, Target, Mail, TrendingUp, RefreshCw, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { jobs, isActive } = useJobs();
  const isCollecting = isActive('collect');
  const isAnalyzing = isActive('analyze');

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await getDashboard();
      return response.data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const collectMutation = useMutation({
    mutationFn: startCollectJob,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  });

  const analyzeMutation = useMutation({
    mutationFn: () => startAnalyzeJob(50),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  });

  const handleCollect = () => collectMutation.mutate();
  const handleAnalyze = () => analyzeMutation.mutate();
  const startError = collectMutation.isError || analyzeMutation.isError;

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">
            Overview of your product opportunity radar system
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mb-8 flex gap-4">
          <button
            onClick={handleCollect}
            disabled={isCollecting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isCollecting ? 'animate-spin' : ''}`} />
            {isCollecting ? 'Collecting...' : 'Collect Products'}
          </button>
          
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (stats?.analyzed_products === stats?.total_products)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Sparkles className={`h-4 w-4 mr-2 ${isAnalyzing ? 'animate-pulse' : ''}`} />
            {isAnalyzing ? 'Analyzing...' : 'Analyze Pending'}
          </button>
        </div>
        {startError && (
          <p className="-mt-4 mb-8 text-sm text-red-600" role="alert">Could not start the job. Is the backend running?</p>
        )}

        <JobsPanel jobs={jobs} />

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Products"
            value={stats?.total_products || 0}
            icon={Package}
            color="blue"
          />
          <StatCard
            title="Analyzed"
            value={stats?.analyzed_products || 0}
            icon={Sparkles}
            color="purple"
          />
          <StatCard
            title="High-Score Opportunities"
            value={stats?.high_score_opportunities || 0}
            icon={Target}
            color="green"
          />
          <StatCard
            title="Draft Outreach"
            value={stats?.draft_outreach || 0}
            icon={Mail}
            color="orange"
          />
        </div>

        {/* Progress Section */}
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Analysis Progress</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Products Analyzed</span>
                <span>
                  {stats?.analyzed_products || 0} / {stats?.total_products || 0}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      stats?.total_products
                        ? (stats.analyzed_products / stats.total_products) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">System Status</h3>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Total Products</dt>
                <dd className="text-sm font-medium text-gray-900">{stats?.total_products || 0}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Pending Analysis</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {(stats?.total_products || 0) - (stats?.analyzed_products || 0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Total Opportunities</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {stats?.total_opportunities || 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">High-Score (75+)</dt>
                <dd className="text-sm font-medium text-green-600">
                  {stats?.high_score_opportunities || 0}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Next Steps</h3>
            <ul className="space-y-3">
              {(stats?.total_products || 0) === 0 && (
                <li className="flex items-start">
                  <TrendingUp className="h-5 w-5 text-indigo-500 mr-2 mt-0.5" />
                  <span className="text-sm text-gray-600">
                    Click &quot;Collect Products&quot; to start gathering data
                  </span>
                </li>
              )}
              {(stats?.total_products || 0) > 0 && (stats?.analyzed_products || 0) < (stats?.total_products || 0) && (
                <li className="flex items-start">
                  <Sparkles className="h-5 w-5 text-purple-500 mr-2 mt-0.5" />
                  <span className="text-sm text-gray-600">
                    {(stats?.total_products || 0) - (stats?.analyzed_products || 0)} products ready for AI analysis
                  </span>
                </li>
              )}
              {(stats?.high_score_opportunities || 0) > 0 && (
                <li className="flex items-start">
                  <Target className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                  <span className="text-sm text-gray-600">
                    {stats?.high_score_opportunities} high-scoring opportunities to review
                  </span>
                </li>
              )}
              {(stats?.analyzed_products || 0) > 0 && (stats?.draft_outreach || 0) === 0 && (
                <li className="flex items-start">
                  <Mail className="h-5 w-5 text-orange-500 mr-2 mt-0.5" />
                  <span className="text-sm text-gray-600">
                    Generate outreach messages for top opportunities
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
