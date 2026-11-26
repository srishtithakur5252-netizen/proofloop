import React from 'react';

interface StatusBadgeProps {
  status: string;
  label?: string;
}

const STATUS_MAP: Record<string, { label: string; classes: string; dot: string }> = {
  demonstrated: {
    label: 'Demonstrated in submitted work',
    classes: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  evidence_available: {
    label: 'Evidence available',
    classes: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  Demonstrated: {
    label: 'Demonstrated',
    classes: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  partially_demonstrated: {
    label: 'Partially demonstrated',
    classes: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  partial_evidence: {
    label: 'Partial evidence',
    classes: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  'Partially demonstrated': {
    label: 'Partially demonstrated',
    classes: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  in_progress: {
    label: 'In progress',
    classes: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    dot: 'bg-blue-400',
  },
  processing: {
    label: 'Analyzing',
    classes: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    dot: 'bg-blue-400',
  },
  mentioned_only: {
    label: 'Needs further verification',
    classes: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  insufficient_evidence: {
    label: 'Insufficient evidence',
    classes: 'bg-slate-800/80 text-slate-300 border-slate-700',
    dot: 'bg-slate-400',
  },
  not_demonstrated: {
    label: 'Not yet demonstrated',
    classes: 'bg-slate-800/80 text-slate-400 border-slate-700/80',
    dot: 'bg-slate-500',
  },
  'Not yet demonstrated': {
    label: 'Not yet demonstrated',
    classes: 'bg-slate-800/80 text-slate-400 border-slate-700/80',
    dot: 'bg-slate-500',
  },
  not_started: {
    label: 'Not started',
    classes: 'bg-slate-800/80 text-slate-300 border-slate-700',
    dot: 'bg-slate-400',
  },
  failed: {
    label: 'Analysis failed',
    classes: 'bg-red-500/10 text-red-300 border-red-500/30',
    dot: 'bg-red-400',
  },
  live: {
    label: 'Live Gemini AI',
    classes: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    dot: 'bg-blue-400',
  },
  demo: {
    label: 'Demo Analyzer',
    classes: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    dot: 'bg-violet-400',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const cfg = STATUS_MAP[status] ?? {
    label: status,
    classes: 'bg-slate-800/80 text-slate-300 border-slate-700',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      {label ?? cfg.label}
    </span>
  );
};
