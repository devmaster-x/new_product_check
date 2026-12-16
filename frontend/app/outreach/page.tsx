'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { getOutreach, Outreach } from '@/lib/api';
import { Mail, Copy, Check, RefreshCw, User, Link2, ExternalLink } from 'lucide-react';

export default function OutreachPage() {
  const [statusFilter, setStatusFilter] = useState<string>('draft');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const { data: outreachMessages, isLoading } = useQuery({
    queryKey: ['outreach', statusFilter],
    queryFn: async () => {
      const params: { limit: number; status?: string } = { limit: 100 };
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await getOutreach(params);
      return response.data;
    },
  });

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Outreach Messages</h1>
          <p className="mt-2 text-sm text-gray-600">
            Generated personalized outreach messages
          </p>
        </div>

        {/* Filter */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="block w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="all">All Messages</option>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="opened">Opened</option>
                <option value="replied">Replied</option>
              </select>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                {outreachMessages?.length || 0}
              </p>
              <p className="text-sm text-gray-500">Messages</p>
            </div>
          </div>
        </div>

        {/* Messages List */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : outreachMessages && outreachMessages.length > 0 ? (
          <div className="space-y-6">
            {outreachMessages.map((message: Outreach) => (
              <div key={message.id} className="bg-white shadow rounded-lg overflow-hidden">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-indigo-600 mr-2" />
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {message.subject || 'No Subject'}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {message.product_name || `Opportunity #${message.opportunity_id}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        message.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                        message.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                        message.status === 'opened' ? 'bg-yellow-100 text-yellow-800' :
                        message.status === 'replied' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="flex items-center flex-wrap gap-3 mb-4 text-sm">
                    {message.founder_name ? (
                      <>
                        <span className="inline-flex items-center text-gray-700 font-medium">
                          <User className="h-4 w-4 mr-1 text-gray-400" />
                          {message.founder_name}
                        </span>
                        {message.founder_profile_url && (
                          <a href={message.founder_profile_url} target="_blank" rel="noopener noreferrer"
                             className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Profile
                          </a>
                        )}
                        {message.founder_email && (
                          <a href={`mailto:${message.founder_email}`}
                             className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
                            <Mail className="h-4 w-4 mr-1" />
                            {message.founder_email}
                          </a>
                        )}
                        {message.founder_linkedin_url && (
                          <a href={message.founder_linkedin_url} target="_blank" rel="noopener noreferrer"
                             className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
                            <Link2 className="h-4 w-4 mr-1" />
                            LinkedIn
                          </a>
                        )}
                        {message.founder_twitter_url && (
                          <a href={message.founder_twitter_url} target="_blank" rel="noopener noreferrer"
                             className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
                            <Link2 className="h-4 w-4 mr-1" />
                            Twitter
                          </a>
                        )}
                        {message.founder_github_url && (
                          <a href={message.founder_github_url} target="_blank" rel="noopener noreferrer"
                             className="inline-flex items-center text-indigo-600 hover:text-indigo-800">
                            <Link2 className="h-4 w-4 mr-1" />
                            GitHub
                          </a>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400 italic">No contact found &mdash; you&apos;ll need to track this one down manually</span>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                      {message.message}
                    </pre>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => copyToClipboard(message.subject || '', message.id)}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      {copiedId === message.id ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          Copied Subject
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Subject
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => copyToClipboard(message.message, message.id * 1000)}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      {copiedId === message.id * 1000 ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          Copied Message
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Message
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        const fullMessage = `Subject: ${message.subject}\n\n${message.message}`;
                        copyToClipboard(fullMessage, message.id * 10000);
                      }}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      {copiedId === message.id * 10000 ? (
                        <>
                          <Check className="h-4 w-4 mr-2" />
                          Copied All
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy All
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              No outreach messages yet. Generate messages from the Opportunities page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
