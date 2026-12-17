import React from 'react';
import { Link } from 'react-router-dom';
import { Video, Sparkles, ArrowRight, Clock } from 'lucide-react';
import type { Meeting } from '../types';

interface MeetingCardProps {
  meeting: Meeting;
}

export const MeetingCard: React.FC<MeetingCardProps> = ({ meeting }) => {
  const isAnalyzed = Boolean(meeting.summary);
  const formattedDate = new Date(meeting.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const previewText = isAnalyzed
    ? meeting.summary
    : meeting.transcript?.trim()
    ? `"${meeting.transcript}"`
    : 'No transcript yet — open meeting to record, upload audio, or paste notes.';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/40 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 rounded-lg bg-slate-800 text-indigo-400">
            <Video className="w-4 h-4" />
          </div>
          {isAnalyzed ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-3 h-3" />
              <span>Analyzed</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
              <Clock className="w-3 h-3" />
              <span>Pending AI</span>
            </span>
          )}
        </div>

        <h4 className="text-base font-bold text-white mb-2 line-clamp-1">{meeting.title}</h4>

        <p
          className={`text-xs line-clamp-3 mb-4 p-3 rounded-xl border border-slate-800/70 leading-relaxed ${
            isAnalyzed
              ? 'text-slate-300 bg-slate-950/50'
              : meeting.transcript?.trim()
              ? 'text-slate-400 italic bg-slate-950/30'
              : 'text-slate-500 italic bg-slate-950/20'
          }`}
        >
          {previewText}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
        <span className="text-xs text-slate-500 font-mono">{formattedDate}</span>
        <Link
          to={`/projects/${meeting.project_id}/meetings/${meeting.id}`}
          className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          <span>Open Meeting</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
