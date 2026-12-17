import React from 'react';
import { Link } from 'react-router-dom';
import { Folder, ArrowRight, AlertTriangle, ShieldCheck, Trash2, Video, CheckSquare } from 'lucide-react';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  meetingCount?: number;
  taskCount?: number;
  riskCount?: number;
  highRiskCount?: number;
  onDelete?: (project: Project) => void;
  isDeleting?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  meetingCount = 0,
  taskCount = 0,
  riskCount,
  highRiskCount,
  onDelete,
  isDeleting = false,
}) => {
  const formattedDate = new Date(project.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="group bg-slate-900/90 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <Folder className="w-4 h-4" />
            </div>
            <span className="text-xs text-slate-500 font-mono truncate">{formattedDate}</span>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            {riskCount !== undefined && (
              highRiskCount && highRiskCount > 0 ? (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{highRiskCount} High Risk</span>
                </span>
              ) : riskCount > 0 ? (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{riskCount} Medium</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Healthy</span>
                </span>
              )
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(project)}
                disabled={isDeleting}
                title={`Delete ${project.name}`}
                aria-label={`Delete ${project.name}`}
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-indigo-300 transition-colors line-clamp-1">
          {project.name}
        </h3>

        <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 mb-4 min-h-[2.25rem]">
          {project.description || 'No project description provided.'}
        </p>
      </div>

      <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 text-xs text-slate-400">
          <span className="inline-flex items-center space-x-1">
            <Video className="w-3.5 h-3.5 text-slate-500" />
            <strong className="text-slate-200">{meetingCount}</strong>
            <span>{meetingCount === 1 ? 'meeting' : 'meetings'}</span>
          </span>
          <span className="text-slate-700">•</span>
          <span className="inline-flex items-center space-x-1">
            <CheckSquare className="w-3.5 h-3.5 text-slate-500" />
            <strong className="text-slate-200">{taskCount}</strong>
            <span>{taskCount === 1 ? 'task' : 'tasks'}</span>
          </span>
        </div>

        <Link
          to={`/projects/${project.id}`}
          className="inline-flex items-center space-x-1.5 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-semibold text-xs transition-colors"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
