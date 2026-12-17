import React, { useEffect, useState } from 'react';
import { Link, useLocation, matchPath } from 'react-router-dom';
import { Bot, CheckCircle2, AlertCircle, LayoutDashboard, Kanban, Folder } from 'lucide-react';
import { checkHealth } from '../services/api';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);

  const projectMatch =
    matchPath('/projects/:projectId/*', location.pathname) ||
    matchPath('/projects/:projectId', location.pathname);
  const projectId = projectMatch?.params?.projectId;

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        await checkHealth();
        if (active) setIsBackendHealthy(true);
      } catch {
        if (active) setIsBackendHealthy(false);
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, []);

  const isDashboard = location.pathname === '/';
  const isTaskBoard = Boolean(matchPath('/projects/:projectId/tasks', location.pathname));
  const isProjectView = Boolean(projectId) && !isTaskBoard;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-6 min-w-0">
          <Link to="/" className="flex items-center space-x-2.5 group shrink-0">
            <div className="p-1.5 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-500/20">
              <Bot className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-sm sm:text-base text-white tracking-tight block">
                AI Meeting-to-Execution OS
              </span>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center space-x-1">
            <Link
              to="/"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isDashboard
                  ? 'bg-slate-800 text-white border border-slate-700/70'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Projects</span>
            </Link>

            {projectId && (
              <>
                <Link
                  to={`/projects/${projectId}`}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isProjectView
                      ? 'bg-slate-800 text-white border border-slate-700/70'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Folder className="w-3.5 h-3.5" />
                  <span>Workspace</span>
                </Link>
                <Link
                  to={`/projects/${projectId}/tasks`}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isTaskBoard
                      ? 'bg-slate-800 text-white border border-slate-700/70'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Kanban className="w-3.5 h-3.5" />
                  <span>Task Board</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center space-x-2 text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 shrink-0">
          <span className="text-slate-400 hidden sm:inline">API:</span>
          {isBackendHealthy === null ? (
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          ) : isBackendHealthy ? (
            <span className="inline-flex items-center space-x-1 text-emerald-400">
              <CheckCircle2 className="w-3 h-3" />
              <span>ONLINE</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 text-rose-400">
              <AlertCircle className="w-3 h-3" />
              <span>OFFLINE</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
