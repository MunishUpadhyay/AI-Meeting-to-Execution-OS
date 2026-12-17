import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Kanban, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getProject, getTasks } from '../services/api';
import type { Project, Task, TaskStatus } from '../types';
import { TaskColumn } from '../components/TaskColumn';
import { LoadingState } from '../components/LoadingState';

export const TaskBoard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const pId = Number(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusUpdateMessage, setStatusUpdateMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isNaN(pId)) return;
    let active = true;

    const loadBoard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [projData, tasksData] = await Promise.all([
          getProject(pId),
          getTasks(pId),
        ]);
        if (!active) return;
        setProject(projData);
        setTasks(tasksData);
      } catch (err) {
        if (active) {
          setError((err as Error).message || 'Failed to load task board.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadBoard();
    return () => {
      active = false;
    };
  }, [pId]);

  const handleTaskStatusUpdate = (updatedTask: Task) => {
    setTasks((prevTasks) => prevTasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    setStatusUpdateMessage(`Updated "${updatedTask.title}" to ${updatedTask.status.replace('_', ' ')}.`);
    setTimeout(() => setStatusUpdateMessage(null), 3500);
  };

  if (isLoading) {
    return <LoadingState message="Loading project task board..." />;
  }

  if (error || !project) {
    return (
      <div className="space-y-6">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
        <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="font-bold">Task Board Error</p>
            <p className="text-xs text-rose-400/90">{error || 'Project not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  const columns: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/projects/${pId}`}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Workspace & Risk Engine</span>
        </Link>

        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl">
          <span>Total: <strong className="text-white">{tasks.length}</strong></span>
          <span className="text-slate-700">•</span>
          <span className="text-rose-400">Blocked: <strong>{tasks.filter((t) => t.status === 'BLOCKED').length}</strong></span>
          <span className="text-slate-700">•</span>
          <span className="text-emerald-400">Done: <strong>{tasks.filter((t) => t.status === 'DONE').length}</strong></span>
        </div>
      </div>

      {/* Page Title */}
      <div className="border-b border-slate-800/80 pb-5 space-y-3">
        <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono font-semibold uppercase tracking-wider">
          <Kanban className="w-4 h-4" />
          <span>Execution Board</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {project.name} — Task Board
        </h1>
        <p className="text-slate-400 text-sm">
          Update task statuses to reflect live execution progress. Changes automatically recalculate project risks.
        </p>

        {statusUpdateMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium inline-flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusUpdateMessage}</span>
          </div>
        )}
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {columns.map((status) => (
          <TaskColumn
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            onStatusChange={handleTaskStatusUpdate}
          />
        ))}
      </div>
    </div>
  );
};
