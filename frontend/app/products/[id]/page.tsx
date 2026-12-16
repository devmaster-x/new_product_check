'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, RefreshCw, Sparkles, Mail, Copy, TrendingUp, MessageCircle } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { getProductDetail, analyzeProduct, generateOutreach, Founder, Opportunity } from '@/lib/api';
import { formatSource, formatDate, getScoreBadgeColor, getSourceBadgeColor } from '@/lib/utils';

const BADGE = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
const PRIMARY_BUTTON =
  'inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400';
const SECONDARY_BUTTON =
  'inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500';

const SUB_SCORES: { key: keyof Pick<Opportunity, 'freshness_score' | 'stack_match_score' | 'pain_score' | 'growth_stage_score'>; label: string }[] = [
  { key: 'freshness_score', label: 'Freshness' },
  { key: 'stack_match_score', label: 'Stack match' },
  { key: 'pain_score', label: 'Pain' },
  { key: 'growth_stage_score', label: 'Growth stage' },
];

const LISTS: { key: 'pain_points' | 'growth_opportunities' | 'recommended_services'; label: string }[] = [
  { key: 'pain_points', label: 'Pain points' },
  { key: 'growth_opportunities', label: 'Growth opportunities' },
  { key: 'recommended_services', label: 'Recommended services' },
];

function BackLink() {
  return (
    <Link href="/products" className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800">
      <ArrowLeft className="h-4 w-4 mr-1" aria-hidden="true" />
      Back to products
    </Link>
  );
}

function FounderLinks({ founder }: { founder: Founder }) {
  const links = [
    founder.email ? { label: 'Email', href: `mailto:${founder.email}` } : null,
    founder.linkedin_url ? { label: 'LinkedIn', href: founder.linkedin_url } : null,
    founder.twitter_url ? { label: 'Twitter', href: founder.twitter_url } : null,
    founder.github_url ? { label: 'GitHub', href: founder.github_url } : null,
  ].filter((link): link is { label: string; href: string } => link !== null);

  return (
    <ul className="flex flex-wrap gap-4 text-sm">
      {links.map((link) => (
        <li key={link.label}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
            <ExternalLink className="h-4 w-4 mr-1" aria-hidden="true" />
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const queryClient = useQueryClient();

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await getProductDetail(id)).data,
    enabled: Number.isFinite(id),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['product', id] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['opportunities'] });
  };

  const analyzeMutation = useMutation({ mutationFn: () => analyzeProduct(id), onSuccess: invalidate });
  const outreachMutation = useMutation({
    mutationFn: (opportunityId: number) => generateOutreach(opportunityId),
    onSuccess: invalidate,
  });

  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  return (
    <div className="min-h-screen">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <BackLink />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64" role="status" aria-live="polite">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
            <span className="sr-only">Loading product</span>
          </div>
        ) : notFound ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">Product not found</p>
          </div>
        ) : error || !product ? (
          <div className="text-center py-12 bg-white rounded-lg shadow" role="alert">
            <p className="text-gray-500">Could not load the product.</p>
          </div>
        ) : (
          <>
            <section className="bg-white shadow rounded-lg p-6 mb-6" aria-labelledby="product-title">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h1 id="product-title" className="text-3xl font-bold text-gray-900">{product.name}</h1>
                    <span className={`${BADGE} ${getSourceBadgeColor(product.source)}`}>{formatSource(product.source)}</span>
                    {product.analyzed === 1 && product.score > 0 && (
                      <span className={`${BADGE} ${getScoreBadgeColor(product.score)}`}>Score: {product.score.toFixed(0)}</span>
                    )}
                  </div>
                  {product.tagline && <p className="text-base text-gray-600 mb-2">{product.tagline}</p>}
                  {product.description && <p className="text-sm text-gray-500 mb-4 whitespace-pre-wrap">{product.description}</p>}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <span className="inline-flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1" aria-hidden="true" />
                      {product.upvotes} upvotes
                    </span>
                    <span className="inline-flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" aria-hidden="true" />
                      {product.comments_count} comments
                    </span>
                    <span>Launched {formatDate(product.launch_date)}</span>
                    {product.category && <span>Category: {product.category}</span>}
                  </div>
                </div>
                <a href={product.url} target="_blank" rel="noopener noreferrer" className={`${SECONDARY_BUTTON} flex-shrink-0`}>
                  <ExternalLink className="h-4 w-4 mr-1" aria-hidden="true" />
                  Visit
                </a>
              </div>
            </section>

            <section className="bg-white shadow rounded-lg p-6 mb-6" aria-labelledby="analysis-title">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <h2 id="analysis-title" className="text-lg font-medium text-gray-900">Analysis</h2>
                {product.opportunity?.is_fallback && (
                  <span className={`${BADGE} bg-amber-100 text-amber-800`}>Fallback analysis</span>
                )}
              </div>
              {product.opportunity ? (
                <div className="space-y-6">
                  {product.opportunity.is_fallback && (
                    <p className="text-sm text-amber-800">The model did not return valid JSON; these values are fixed defaults.</p>
                  )}
                  <dl className="grid grid-cols-2 gap-4">
                    {SUB_SCORES.map((score) => (
                      <div key={score.key} className="rounded-md bg-gray-50 p-4">
                        <dt className="text-sm text-gray-500">{score.label}</dt>
                        <dd className="text-2xl font-semibold text-gray-900">{product.opportunity?.[score.key].toFixed(0)}</dd>
                      </div>
                    ))}
                  </dl>
                  {LISTS.map((list) => {
                    const items = product.opportunity?.[list.key];
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={list.key}>
                        <h3 className="text-sm font-medium text-gray-900 mb-2">{list.label}</h3>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                          {items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                  {product.opportunity.outreach_angle && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 mb-2">Outreach angle</h3>
                      <p className="text-sm text-gray-700">{product.opportunity.outreach_angle}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <p className="text-sm text-gray-500">Not analyzed yet</p>
                  <button type="button" onClick={() => analyzeMutation.mutate()} disabled={analyzeMutation.isPending} className={PRIMARY_BUTTON}>
                    <Sparkles className="h-4 w-4 mr-1" aria-hidden="true" />
                    {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze'}
                  </button>
                  {analyzeMutation.isError && (
                    <p className="text-sm text-red-600" role="alert">Analysis failed. Check that Ollama is running.</p>
                  )}
                </div>
              )}
            </section>

            {product.founder && (
              <section className="bg-white shadow rounded-lg p-6 mb-6" aria-labelledby="founder-title">
                <h2 id="founder-title" className="text-lg font-medium text-gray-900 mb-3">Founder</h2>
                <p className="text-sm text-gray-900 mb-1">
                  {product.founder.profile_url ? (
                    <a href={product.founder.profile_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800">
                      {product.founder.name}
                    </a>
                  ) : (
                    product.founder.name
                  )}
                </p>
                {product.founder.company_name && <p className="text-sm text-gray-500 mb-3">{product.founder.company_name}</p>}
                <FounderLinks founder={product.founder} />
              </section>
            )}

            <section className="bg-white shadow rounded-lg p-6" aria-labelledby="outreach-title">
              <h2 id="outreach-title" className="text-lg font-medium text-gray-900 mb-3">Outreach draft</h2>
              {product.outreach ? (
                <div className="space-y-3">
                  {product.outreach.subject && <p className="text-sm font-medium text-gray-900">{product.outreach.subject}</p>}
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">{product.outreach.message}</pre>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(product.outreach?.message ?? '')}
                    className={SECONDARY_BUTTON}
                  >
                    <Copy className="h-4 w-4 mr-1" aria-hidden="true" />
                    Copy
                  </button>
                </div>
              ) : product.opportunity ? (
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => outreachMutation.mutate(product.opportunity!.id)}
                    disabled={outreachMutation.isPending}
                    className={PRIMARY_BUTTON}
                  >
                    <Mail className="h-4 w-4 mr-1" aria-hidden="true" />
                    {outreachMutation.isPending ? 'Generating...' : 'Generate outreach'}
                  </button>
                  {outreachMutation.isError && (
                    <p className="text-sm text-red-600" role="alert">Could not generate the draft.</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Analyze the product first.</p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
