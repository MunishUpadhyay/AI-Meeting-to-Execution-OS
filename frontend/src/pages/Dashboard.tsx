import React, { useEffect, useState } from 'react';
import { Plus, FolderKanban, ShieldAlert, Trash2 } from 'lucide-react';
import {
  getProjects,
  createProject,
  deleteProject,
  getMeetings,
  getTasks,
  getProjectRisks,
} from '../services/api';
import type { Project } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

interface ProjectCounts {
  meetings: number;
  tasks: number;
  riskCount: number;
  highRiskCount: number;
}

export const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [countsMap, setCountsMap] = useState<Record<number, ProjectCounts>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create Project Modal State
  const [showModal, setShowModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Confirmation Modal State
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getProjects();
        if (!active) return;
        setProjects(data);

        const counts: Record<number, ProjectCounts> = {};
        await Promise.all(
          data.map(async (p) => {
            try {
              const [mList, tList, risksData] = await Promise.all([
                getMeetings(p.id),
                getTasks(p.id),
                getProjectRisks(p.id),
              ]);
              counts[p.id] = {
                meetings: mList.length,
                tasks: tList.length,
                riskCount: risksData.summary.risk_count,
                highRiskCount: risksData.summary.high_risk_count,
              };
            } catch {
              counts[p.id] = { meetings: 0, tasks: 0, riskCount: 0, highRiskCount: 0 };
            }
          })
        );
        if (active) {
          setCountsMap(counts);
        }
      } catch (err) {
        if (active) {
          setError((err as Error).message || 'Failed to load projects.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) {
      setModalError('Project name is required.');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);
    try {
      const newProj = await createProject({
        name: projectName.trim(),
        description: projectDesc.trim() || undefined,
      });

      setProjects((prev) => [newProj, ...prev]);
      setCountsMap((prev) => ({
        ...prev,
        [newProj.id]: { meetings: 0, tasks: 0, riskCount: 0, highRiskCount: 0 },
      }));
      setProjectName('');
      setProjectDesc('');
      setShowModal(false);
    } catch (err) {
      setModalError((err as Error).message || 'Failed to create project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    const targetId = projectToDelete.id;
    setIsDeletingId(targetId);
    try {
      await deleteProject(targetId);
      setProjects((prev) => prev.filter((p) => p.id !== targetId));
      setCountsMap((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
      setProjectToDelete(null);
    } catch (err) {
      setError((err as Error).message || 'Failed to delete project.');
      setProjectToDelete(null);
    } finally {
      setIsDeletingId(null);
    }
  };

  const totalMeetings = Object.values(countsMap).reduce((sum, c) => sum + c.meetings, 0);
  const totalTasks = Object.values(countsMap).reduce((sum, c) => sum + c.tasks, 0);
  const totalHighRisks = Object.values(countsMap).reduce((sum, c) => sum + c.highRiskCount, 0);

  return (
    <div className="space-y-8 pb-12">
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <span className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
            Local Execution Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Project Workspaces
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Turn meeting audio or transcripts into structured decisions, tracked tasks, and real-time execution risks.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-indigo-600/25"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Portfolio KPI Summary */}
      {!isLoading && !error && projects.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5">
            <span className="text-xs text-slate-400 block">Projects</span>
            <span className="text-2xl font-bold text-white">{projects.length}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5">
            <span className="text-xs text-slate-400 block">Meetings</span>
            <span className="text-2xl font-bold text-indigo-400">{totalMeetings}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5">
            <span className="text-xs text-slate-400 block">Tracked Tasks</span>
            <span className="text-2xl font-bold text-slate-100">{totalTasks}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3.5">
            <span className="text-xs text-slate-400 block">High Risks</span>
            <span className={`text-2xl font-bold ${totalHighRisks > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {totalHighRisks}
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      {isLoading ? (
        <LoadingState message="Loading project workspaces..." />
      ) : error ? (
        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-center space-x-3">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="font-semibold">Unable to load projects</p>
            <p className="text-xs text-rose-400/90">{error}</p>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project workspace to ingest meeting audio or transcripts."
          actionLabel="Create First Project"
          onAction={() => setShowModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              meetingCount={countsMap[project.id]?.meetings || 0}
              taskCount={countsMap[project.id]?.tasks || 0}
              riskCount={countsMap[project.id]?.riskCount}
              highRiskCount={countsMap[project.id]?.highRiskCount}
              onDelete={(proj) => setProjectToDelete(proj)}
              isDeleting={isDeletingId === project.id}
            />
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <div>
              <h3 className="text-lg font-bold text-white">Create Project Workspace</h3>
              <p className="text-slate-400 text-xs mt-1">
                Group meetings, extracted tasks, decisions, and risk assessments under one workspace.
              </p>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Payment Gateway Launch"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="Brief summary of project objectives..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setModalError(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Project Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Delete Project?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will permanently delete <strong className="text-white">{projectToDelete.name}</strong> along with all of its meetings, tasks, and decisions.
            </p>
            <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={isDeletingId !== null}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeletingId !== null}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {isDeletingId !== null ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
