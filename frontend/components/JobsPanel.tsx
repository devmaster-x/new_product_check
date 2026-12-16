'use client';

import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';
import { getJobs, Job } from '@/lib/api';

const ACTIVE_STATUSES: Job['status'][] = ['queued', 'running'];
const POLL_ACTIVE_MS = 2000;
const POLL_IDLE_MS = 15000;

const KIND_LABELS: Record<Job['kind'], string> = {
  collect: 'Collect products',
  analyze: 'Analyze pending products',
};

export function useJobs() {
  const queryClient = useQueryClient();
  const { data: jobs = [] } = useQuery({
    queryKey: ['jobs'],
    queryFn: async () => (await getJobs(5)).data,
    refetchInterval: (query) => {
      const list = query.state.data ?? [];
      return list.some((job) => ACTIVE_STATUSES.includes(job.status)) ? POLL_ACTIVE_MS : POLL_IDLE_MS;
    },
  });

  const activeCount = jobs.filter((job) => ACTIVE_STATUSES.includes(job.status)).length;
  const previousActive = useRef(activeCount);
  useEffect(() => {
    if (previousActive.current > 0 && activeCount === 0) {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
    }
    previousActive.current = activeCount;
  }, [activeCount, queryClient]);

  const isActive = (kind: Job['kind']) =>
    jobs.some((job) => job.kind === kind && ACTIVE_STATUSES.includes(job.status));

  return { jobs, isActive };
}

function StatusIcon({ status }: { status: Job['status'] }) {
  if (status === 'done') return <CheckCircle2 className="h-5 w-5 text-green-600" aria-hidden="true" />;
  if (status === 'failed') return <XCircle className="h-5 w-5 text-red-600" aria-hidden="true" />;
  if (status === 'running') return <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" aria-hidden="true" />;
  return <Clock className="h-5 w-5 text-gray-400" aria-hidden="true" />;
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function summary(job: Job): string {
  if (job.status === 'queued') return 'Waiting to start';
  if (job.status === 'running') return job.total > 0 ? `${job.done} of ${job.total}` : 'Starting';
  if (job.status === 'failed') return job.errors[0] ?? 'Failed';
  const result = job.result ?? {};
  if (job.kind === 'collect') return `${String(result.total ?? 0)} products collected`;
  return `${String(result.analyzed ?? 0)} products analyzed`;
}

export function JobsPanel({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) return null;

  return (
    <section className="bg-white shadow rounded-lg p-6 mb-8" aria-labelledby="jobs-title" aria-live="polite">
      <h2 id="jobs-title" className="text-lg font-medium text-gray-900 mb-4">Background jobs</h2>
      <ul className="divide-y divide-gray-200">
        {jobs.map((job) => {
          const percent = job.total > 0 ? Math.round((job.done / job.total) * 100) : job.status === 'done' ? 100 : 0;
          return (
            <li key={job.id} className="py-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <StatusIcon status={job.status} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">{KIND_LABELS[job.kind]}</p>
                    <p className="text-sm text-gray-500 truncate">{summary(job)}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{formatTime(job.created_at)}</span>
              </div>
              {ACTIVE_STATUSES.includes(job.status) && (
                <div
                  className="mt-2 h-2 w-full rounded-full bg-gray-200"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  aria-label={`${KIND_LABELS[job.kind]} progress`}
                >
                  <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${percent}%` }} />
                </div>
              )}
              {job.errors.length > 0 && job.status === 'done' && (
                <p className="mt-1 text-xs text-amber-700">{job.errors.length} item(s) failed</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
