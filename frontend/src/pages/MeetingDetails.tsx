import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  FileText,
  CheckCircle2,
  CheckSquare,
  AlertOctagon,
  ShieldAlert,
  Clock,
  AlertCircle,
  Mic,
  Square,
  Upload,
  FileAudio,
  Edit3,
  Save,
} from 'lucide-react';
import {
  getMeeting,
  analyzeMeeting,
  getDecisions,
  getTasks,
  transcribeMeeting,
  updateMeeting,
} from '../services/api';
import type { Meeting, Task, Decision, MeetingAnalysisResponse } from '../types';
import { DecisionList } from '../components/DecisionList';
import { TaskCard } from '../components/TaskCard';
import { LoadingState } from '../components/LoadingState';
import { WavAudioRecorder } from '../utils/audioRecorder';

export const MeetingDetails: React.FC = () => {
  const { projectId, meetingId } = useParams<{ projectId: string; meetingId: string }>();
  const pId = Number(projectId);
  const mId = Number(meetingId);

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [risks, setRisks] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Analysis Trigger State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Speech-to-Text State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);
  const [transcriptionSuccess, setTranscriptionSuccess] = useState<string | null>(null);

  // Transcript Editing State
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [editedTranscript, setEditedTranscript] = useState('');
  const [isSavingTranscript, setIsSavingTranscript] = useState(false);
  const [transcriptSaveSuccess, setTranscriptSaveSuccess] = useState<string | null>(null);

  // Browser Mic Recording State (16kHz PCM WAV)
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recorderRef = useRef<WavAudioRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isNaN(mId)) return;
    let active = true;

    const loadMeeting = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [meetData, decData, taskData] = await Promise.all([
          getMeeting(mId),
          getDecisions(mId),
          getTasks(pId),
        ]);
        if (!active) return;
        setMeeting(meetData);
        setEditedTranscript(meetData.transcript || '');
        setBlockers(meetData.blockers || []);
        setRisks(meetData.risks || []);
        setDecisions(decData);
        setTasks(taskData.filter((t) => t.meeting_id === mId));
      } catch (err) {
        if (active) {
          setError((err as Error).message || 'Failed to load meeting details.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadMeeting();
    return () => {
      active = false;
    };
  }, [mId, pId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (recorderRef.current) {
        void recorderRef.current.cleanup();
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setTranscriptionError(null);
      setTranscriptionSuccess(null);
    }
  };

  const handleTranscribe = async () => {
    if (!selectedFile || isTranscribing || isNaN(mId)) return;

    setIsTranscribing(true);
    setTranscriptionError(null);
    setTranscriptionSuccess(null);

    try {
      const response = await transcribeMeeting(mId, selectedFile);
      setMeeting((prev) => (prev ? { ...prev, transcript: response.transcript } : prev));
      setEditedTranscript(response.transcript);
      setTranscriptionSuccess('Audio transcribed locally via Moonshine ONNX. Review and analyze below.');
      setSelectedFile(null);
    } catch (err) {
      setTranscriptionError((err as Error).message || 'Speech-to-text transcription failed.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSaveTranscript = async () => {
    if (isSavingTranscript || isNaN(mId)) return;
    setIsSavingTranscript(true);
    setTranscriptSaveSuccess(null);
    setTranscriptionError(null);
    try {
      const updated = await updateMeeting(mId, { transcript: editedTranscript });
      setMeeting(updated);
      setIsEditingTranscript(false);
      setTranscriptSaveSuccess('Transcript saved.');
      setTimeout(() => setTranscriptSaveSuccess(null), 3000);
    } catch (err) {
      setTranscriptionError((err as Error).message || 'Failed to update transcript.');
    } finally {
      setIsSavingTranscript(false);
    }
  };

  const startRecording = async () => {
    try {
      const recorder = new WavAudioRecorder();
      await recorder.start();
      recorderRef.current = recorder;

      setIsRecording(true);
      setRecordingSeconds(0);
      setTranscriptionError(null);
      setTranscriptionSuccess(null);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setTranscriptionError(
        (err as Error).message || 'Microphone access denied or unavailable in this browser.'
      );
    }
  };

  const stopRecording = async () => {
    if (!recorderRef.current || !isRecording) return;
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      const recordedFile = await recorderRef.current.stop();
      setSelectedFile(recordedFile);
    } catch (err) {
      setTranscriptionError((err as Error).message || 'Failed to capture audio recording.');
    } finally {
      recorderRef.current = null;
    }
  };

  const handleAnalyze = async () => {
    if (isAnalyzing || isNaN(mId)) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const result: MeetingAnalysisResponse = await analyzeMeeting(mId);

      setMeeting((prev) =>
        prev
          ? {
              ...prev,
              summary: result.summary,
              blockers: result.blockers || [],
              risks: result.risks || [],
            }
          : prev
      );
      setBlockers(result.blockers || []);
      setRisks(result.risks || []);

      const [updatedDecisions, updatedTasks] = await Promise.all([
        getDecisions(mId),
        getTasks(pId),
      ]);

      setDecisions(updatedDecisions);
      setTasks(updatedTasks.filter((t) => t.meeting_id === mId));
    } catch (err) {
      setAnalysisError((err as Error).message || 'Unable to analyze this meeting.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading meeting..." />;
  }

  if (error || !meeting) {
    return (
      <div className="space-y-6">
        <Link
          to={`/projects/${pId}`}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Project</span>
        </Link>
        <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="font-bold">Meeting Error</p>
            <p className="text-xs text-rose-400/90">{error || 'Meeting not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  const hasTranscript = Boolean(meeting.transcript?.trim());
  const isAnalyzed = Boolean(meeting.summary);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/projects/${pId}`}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Workspace</span>
        </Link>

        {isAnalyzed ? (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Analysis Complete</span>
          </span>
        ) : (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            <Clock className="w-3.5 h-3.5" />
            <span>Ready for Analysis</span>
          </span>
        )}
      </div>

      {/* Header + Primary Analyze CTA */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {meeting.title}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Step 1: Capture audio or edit transcript • Step 2: Run local Qwen 2.5 extraction
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !hasTranscript}
            title={!hasTranscript ? 'Add or transcribe a transcript first' : undefined}
            className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${
              isAnalyzing || !hasTranscript
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : isAnalyzed
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-600 hover:text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/25'
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing with Qwen 2.5...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{isAnalyzed ? 'Re-Run AI Analysis' : 'Analyze Meeting with AI'}</span>
              </>
            )}
          </button>
        </div>

        {isAnalyzing && (
          <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 text-xs flex items-center space-x-3">
            <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
            <span>
              Running local Qwen 2.5 inference via Ollama to extract summary, decisions, tasks, blockers, and risks...
            </span>
          </div>
        )}

        {analysisError && (
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{analysisError}</span>
          </div>
        )}
      </div>

      {/* STAGE 1: Input Workspace (Audio Capture + Transcript Side-by-Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Audio Input Card */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-indigo-400 border-b border-slate-800/80 pb-3">
              <FileAudio className="w-4 h-4" />
              <h2 className="font-bold text-sm text-white">Audio Input (Moonshine ONNX)</h2>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Record live microphone audio (captured as 16 kHz PCM <code className="text-slate-300">.wav</code>) or upload an audio file (<code className="text-slate-300">.wav, .mp3, .ogg, .flac</code>).
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition-colors max-w-full">
                <Upload className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate max-w-[180px]">
                  {selectedFile ? selectedFile.name : 'Choose Audio File'}
                </span>
                <input
                  type="file"
                  accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a,.webm,.aac"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {isRecording ? (
                <button
                  type="button"
                  onClick={() => void stopRecording()}
                  className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors animate-pulse"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop ({recordingSeconds}s)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startRecording()}
                  disabled={isTranscribing}
                  className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <Mic className="w-3.5 h-3.5 text-rose-400" />
                  <span>Record Mic</span>
                </button>
              )}
            </div>

            {transcriptionSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                {transcriptionSuccess}
              </div>
            )}

            {transcriptionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {transcriptionError}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleTranscribe}
            disabled={!selectedFile || isTranscribing || isRecording}
            className={`w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors ${
              !selectedFile || isTranscribing || isRecording
                ? 'bg-slate-800 text-slate-500 border border-slate-800 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isTranscribing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Transcribing Locally...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Transcribe Audio to Transcript</span>
              </>
            )}
          </button>
        </div>

        {/* Editable Transcript Card */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <h2 className="font-bold text-sm text-white">Meeting Transcript</h2>
            </div>

            <div className="flex items-center space-x-2">
              {transcriptSaveSuccess && (
                <span className="text-xs text-emerald-400 font-medium px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  {transcriptSaveSuccess}
                </span>
              )}

              {isEditingTranscript ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingTranscript(false);
                      setEditedTranscript(meeting.transcript || '');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTranscript}
                    disabled={isSavingTranscript}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    {isSavingTranscript ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditedTranscript(meeting.transcript || '');
                    setIsEditingTranscript(true);
                  }}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{hasTranscript ? 'Edit Transcript' : 'Paste / Write Transcript'}</span>
                </button>
              )}
            </div>
          </div>

          {isEditingTranscript ? (
            <textarea
              value={editedTranscript}
              onChange={(e) => setEditedTranscript(e.target.value)}
              rows={8}
              placeholder="Paste or edit the meeting transcript here..."
              className="w-full bg-slate-950 border border-indigo-500/50 rounded-xl p-3.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-400 resize-y leading-relaxed"
            />
          ) : (
            <pre className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed min-h-[175px] max-h-64 overflow-y-auto">
              {hasTranscript
                ? meeting.transcript
                : 'No transcript yet. Record or upload audio on the left, or click "Paste / Write Transcript" to add notes.'}
            </pre>
          )}
        </div>
      </div>

      {/* STAGE 2: AI Executive Summary */}
      {isAnalyzed && meeting.summary && (
        <section className="bg-slate-900/90 border border-indigo-500/25 rounded-2xl p-6 space-y-2.5">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Sparkles className="w-4 h-4" />
            <h3 className="font-bold text-base text-white">AI Executive Summary</h3>
          </div>
          <p className="text-slate-200 text-sm leading-relaxed">{meeting.summary}</p>
        </section>
      )}

      {/* Decisions & Blockers/Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-white">Extracted Decisions ({decisions.length})</h3>
          </div>
          <DecisionList decisions={decisions} />
        </section>

        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <AlertOctagon className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-base text-white">Blockers & Identified Risks</h3>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Blockers ({blockers.length})
              </span>
              {blockers.length === 0 ? (
                <p className="text-xs text-slate-500 italic p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                  No explicit blockers reported.
                </p>
              ) : (
                <ul className="space-y-2">
                  {blockers.map((blocker, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-2"
                    >
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{blocker}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <span className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Risks ({risks.length})
              </span>
              {risks.length === 0 ? (
                <p className="text-xs text-slate-500 italic p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                  No explicit execution risks identified.
                </p>
              ) : (
                <ul className="space-y-2">
                  {risks.map((risk, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 text-amber-300 text-xs flex items-center space-x-2"
                    >
                      <AlertOctagon className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* STAGE 3: Extracted Tasks */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-base text-white">Extracted Tasks ({tasks.length})</h3>
          </div>
          <Link
            to={`/projects/${pId}/tasks`}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Open Kanban Board →
          </Link>
        </div>

        {tasks.length === 0 ? (
          <div className="p-6 text-center border-2 border-dashed border-slate-800/80 rounded-xl bg-slate-950/40">
            <p className="text-slate-400 text-sm">No tasks extracted for this meeting yet.</p>
            {!isAnalyzed && (
              <p className="text-slate-500 text-xs mt-1">
                Click "Analyze Meeting with AI" once a transcript is ready.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={(updated) => {
                  setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
