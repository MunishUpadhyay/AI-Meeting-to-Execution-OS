import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Clock,
  Link as LinkIcon,
  Activity,
} from 'lucide-react';

import type { ProjectRisksResponse, Risk, RiskSeverity } from '../types';

interface RiskPanelProps {
  risksData: ProjectRisksResponse | null;
  loading: boolean;
  error: string | null;
}

export const RiskPanel: React.FC<RiskPanelProps> = ({ risksData, loading, error }) => {
  if (loading) {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center space-x-3 text-slate-400 text-sm">
          <Activity className="w-4 h-4 animate-spin text-indigo-400" />
          <span>Evaluating execution risk rules...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-900/90 border border-rose-500/30 rounded-2xl p-5">
        <div className="flex items-center space-x-3 text-rose-400">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <h4 className="font-semibold text-sm text-rose-300">Risk Assessment Unavailable</h4>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!risksData) {
    return null;
  }

  const { summary, risks } = risksData;

  const getSeverityBadge = (severity: RiskSeverity) => {
    if (severity === 'HIGH') {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <AlertTriangle className="w-3 h-3" />
          <span>HIGH</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
        <AlertCircle className="w-3 h-3" />
        <span>MEDIUM</span>
      </span>
    );
  };

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Execution Intelligence & Risk Engine</h3>
            <p className="text-xs text-slate-400">
              Deterministic rule-based risk evaluation across task status, deadlines & dependencies
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700/60">
            {summary.risk_count} {summary.risk_count === 1 ? 'Risk' : 'Risks'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            {summary.high_risk_count} High
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {summary.medium_risk_count} Medium
          </span>
        </div>
      </div>

      {/* Compact Execution Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="bg-slate-950/60 rounded-xl px-3 py-2.5 border border-slate-800/70 flex items-center justify-between">
          <span className="text-xs text-slate-400">Tasks</span>
          <span className="text-base font-bold text-slate-100">{summary.total_tasks}</span>
        </div>
        <div className="bg-slate-950/60 rounded-xl px-3 py-2.5 border border-slate-800/70 flex items-center justify-between">
          <span className="text-xs text-emerald-400/80">Done</span>
          <span className="text-base font-bold text-emerald-400">{summary.completed_tasks}</span>
        </div>
        <div className="bg-slate-950/60 rounded-xl px-3 py-2.5 border border-slate-800/70 flex items-center justify-between">
          <span className="text-xs text-indigo-400/80">Active</span>
          <span className="text-base font-bold text-indigo-400">{summary.in_progress_tasks}</span>
        </div>
        <div className="bg-slate-950/60 rounded-xl px-3 py-2.5 border border-slate-800/70 flex items-center justify-between">
          <span className="text-xs text-rose-400/80">Blocked</span>
          <span className="text-base font-bold text-rose-400">{summary.blocked_tasks}</span>
        </div>
        <div className="bg-slate-950/60 rounded-xl px-3 py-2.5 border border-slate-800/70 flex items-center justify-between col-span-2 sm:col-span-1">
          <span className="text-xs text-amber-400/80">Overdue</span>
          <span className="text-base font-bold text-amber-400">{summary.overdue_tasks}</span>
        </div>
      </div>

      {/* Risk Cards List */}
      {risks.length === 0 ? (
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-center space-x-2 text-emerald-400 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>No active execution risks detected for this project.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {risks.map((risk: Risk, idx: number) => {
            const isHigh = risk.severity === 'HIGH';
            return (
              <div
                key={`${risk.related_task_id}-${risk.type}-${idx}`}
                className={`p-4 rounded-xl border transition-colors ${
                  isHigh
                    ? 'bg-rose-950/15 border-rose-500/30 hover:border-rose-500/50'
                    : 'bg-amber-950/15 border-amber-500/30 hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center space-x-2">
                    {getSeverityBadge(risk.severity)}
                    <span className="text-[11px] font-mono text-slate-400">
                      {risk.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <h5 className="font-semibold text-slate-100 text-sm mb-1">{risk.title}</h5>
                <p className="text-xs text-slate-300 mb-3 leading-relaxed">{risk.description}</p>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/60 text-xs">
                  <span className="inline-flex items-center space-x-1 text-slate-300 bg-slate-800/80 px-2 py-0.5 rounded-md">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="truncate max-w-[180px]">{risk.related_task_title}</span>
                  </span>

                  {risk.dependency_task_title && (
                    <span className="inline-flex items-center space-x-1 text-rose-300 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md">
                      <LinkIcon className="w-3 h-3 text-rose-400" />
                      <span className="truncate max-w-[160px]">
                        Needs: {risk.dependency_task_title}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
