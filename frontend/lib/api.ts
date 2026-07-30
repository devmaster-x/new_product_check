import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Product {
  id: number;
  name: string;
  url: string;
  tagline?: string;
  description?: string;
  category?: string;
  launch_date?: string;
  source: string;
  source_url?: string;
  upvotes: number;
  comments_count: number;
  logo_url?: string;
  score: number;
  analyzed: number;
}

export interface Opportunity {
  id: number;
  product_id: number;
  score: number;
  pain_points?: string[];
  growth_opportunities?: string[];
  recommended_services?: string[];
  outreach_angle?: string;
  stack_match_score: number;
  growth_stage_score: number;
  pain_score: number;
  freshness_score: number;
  created_at?: string;
}

export interface Outreach {
  id: number;
  opportunity_id: number;
  subject?: string;
  message: string;
  status: string;
  product_name?: string;
  founder_name?: string;
  founder_email?: string;
  founder_linkedin_url?: string;
  founder_twitter_url?: string;
  founder_github_url?: string;
  founder_profile_url?: string;
}

export interface DashboardStats {
  total_products: number;
  analyzed_products: number;
  total_opportunities: number;
  high_score_opportunities: number;
  draft_outreach: number;
}

// API Functions

// Collection
export const collectAll = () => api.post('/collect/all');
export const collectProductHunt = (first: number = 20) => 
  api.post(`/collect/producthunt?first=${first}`);
export const collectHackerNews = (limit: number = 30) => 
  api.post(`/collect/hackernews?limit=${limit}`);
export const collectIndieHackers = (limit: number = 20) => 
  api.post(`/collect/indiehackers?limit=${limit}`);
export const collectGitHub = (limit: number = 15) => 
  api.post(`/collect/github?limit=${limit}`);

// Products
export const getProducts = (params?: {
  source?: string;
  analyzed?: number;
  min_score?: number;
  limit?: number;
}) => api.get<Product[]>('/products', { params });

export const getProduct = (id: number) => 
  api.get<Product>(`/products/${id}`);

// Analysis
export const analyzeProduct = (id: number) => 
  api.post(`/analyze/${id}`);

export const analyzePending = (limit: number = 10) => 
  api.post(`/analyze/pending?limit=${limit}`);

export const scoreProduct = (id: number) => 
  api.post(`/score/${id}`);

// Opportunities
export const getOpportunities = (params?: {
  min_score?: number;
  limit?: number;
  sort_by?: 'score' | 'analyzed_at';
}) => api.get<Opportunity[]>('/opportunities', { params });

export const getOpportunity = (id: number) => 
  api.get<Opportunity>(`/opportunities/${id}`);

// Outreach
export const generateOutreach = (opportunityId: number) => 
  api.post(`/outreach/generate/${opportunityId}`);

export const getOutreach = (params?: {
  status?: string;
  limit?: number;
}) => api.get<Outreach[]>('/outreach', { params });

// Dashboard
export const getDashboard = () => 
  api.get<DashboardStats>('/dashboard');

// Contacts
export const findContacts = (productId: number) => 
  api.post(`/contacts/find/${productId}`);
