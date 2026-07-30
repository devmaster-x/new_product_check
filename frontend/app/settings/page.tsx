'use client';

import { Navigation } from '@/components/Navigation';
import { Settings as SettingsIcon, Database, Zap, GitBranch, Info } from 'lucide-react';

export default function SettingsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-sm text-gray-600">
            System configuration and information
          </p>
        </div>

        {/* API Configuration */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Zap className="h-5 w-5 text-indigo-600 mr-2" />
            <h2 className="text-lg font-medium text-gray-900">API Configuration</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Base URL
              </label>
              <input
                type="text"
                value={apiUrl}
                readOnly
                className="block w-full rounded-md border-gray-300 bg-gray-50 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
              <p className="mt-1 text-sm text-gray-500">
                Backend API endpoint. Configure in .env.local
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-400 mr-2" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium mb-1">API Status</p>
                  <p>Make sure your backend server is running at <code className="bg-blue-100 px-1 py-0.5 rounded">{apiUrl}</code></p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Database className="h-5 w-5 text-green-600 mr-2" />
            <h2 className="text-lg font-medium text-gray-900">Data Sources</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Product Hunt</p>
                <p className="text-sm text-gray-500">GraphQL API</p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Configured
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Hacker News</p>
                <p className="text-sm text-gray-500">Firebase API</p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Indie Hackers</p>
                <p className="text-sm text-gray-500">RSS Feed</p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">GitHub Trending</p>
                <p className="text-sm text-gray-500">RSS Feed</p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>
          </div>
        </div>

        {/* System Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <GitBranch className="h-5 w-5 text-purple-600 mr-2" />
            <h2 className="text-lg font-medium text-gray-900">System Information</h2>
          </div>
          
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-l-4 border-indigo-500 pl-4">
              <dt className="text-sm font-medium text-gray-500">Frontend Version</dt>
              <dd className="text-lg font-semibold text-gray-900">1.0.0</dd>
            </div>
            
            <div className="border-l-4 border-purple-500 pl-4">
              <dt className="text-sm font-medium text-gray-500">Backend Framework</dt>
              <dd className="text-lg font-semibold text-gray-900">FastAPI</dd>
            </div>
            
            <div className="border-l-4 border-green-500 pl-4">
              <dt className="text-sm font-medium text-gray-500">Database</dt>
              <dd className="text-lg font-semibold text-gray-900">SQLite</dd>
            </div>
            
            <div className="border-l-4 border-orange-500 pl-4">
              <dt className="text-sm font-medium text-gray-500">AI Engine</dt>
              <dd className="text-lg font-semibold text-gray-900">Ollama</dd>
            </div>
          </dl>
        </div>

        {/* Documentation Links */}
        <div className="mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
          <h3 className="text-lg font-medium mb-4">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-all"
            >
              <p className="font-medium mb-1">API Documentation</p>
              <p className="text-sm opacity-90">Interactive API docs</p>
            </a>
            
            <div className="block p-4 bg-white bg-opacity-20 rounded-lg">
              <p className="font-medium mb-1">Getting Started</p>
              <p className="text-sm opacity-90">Setup and configuration</p>
            </div>
            
            <div className="block p-4 bg-white bg-opacity-20 rounded-lg">
              <p className="font-medium mb-1">GitHub Repository</p>
              <p className="text-sm opacity-90">Source code and issues</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
