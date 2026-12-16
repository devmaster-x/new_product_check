import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-green-600 bg-green-50';
  if (score >= 80) return 'text-green-500 bg-green-50';
  if (score >= 70) return 'text-yellow-600 bg-yellow-50';
  if (score >= 60) return 'text-orange-600 bg-orange-50';
  return 'text-red-600 bg-red-50';
}

export function getScoreBadgeColor(score: number): string {
  if (score >= 90) return 'bg-green-100 text-green-800';
  if (score >= 80) return 'bg-green-100 text-green-700';
  if (score >= 70) return 'bg-yellow-100 text-yellow-800';
  if (score >= 60) return 'bg-orange-100 text-orange-800';
  return 'bg-red-100 text-red-800';
}

export function getSourceBadgeColor(source: string): string {
  switch (source) {
    case 'product_hunt':
      return 'bg-orange-100 text-orange-800';
    case 'hacker_news':
      return 'bg-orange-100 text-orange-700';
    case 'indie_hackers':
      return 'bg-blue-100 text-blue-800';
    case 'github_trending':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

export function formatSource(source: string): string {
  switch (source) {
    case 'product_hunt':
      return 'Product Hunt';
    case 'hacker_news':
      return 'Hacker News';
    case 'indie_hackers':
      return 'Indie Hackers';
    case 'github_trending':
      return 'GitHub';
    default:
      return source;
  }
}

export function formatDate(date: string | undefined): string {
  if (!date) return 'Unknown';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function truncate(str: string | undefined, maxLength: number): string {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
}
