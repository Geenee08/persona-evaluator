'use client';

import { useState } from 'react';
import UploadArea from '@/components/UploadArea';
import TaskInput from '@/components/TaskInput';
import EvaluationGrid from '@/components/EvaluationGrid';
import { EvaluationResult } from '@/types';

type AppState = 'idle' | 'loading' | 'results';

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="px-4 py-3 border-b border-gray-100 last:border-b-0">
          <div className="h-3 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="space-y-1.5">
            <div className="h-3 bg-gray-100 rounded w-full" />
            <div className="h-3 bg-gray-100 rounded w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<AppState>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [task, setTask] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFileSelect(f: File) {
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
    setError(null);
  }

  async function handleEvaluate() {
    if (!file) { setError('Please upload a screenshot.'); return; }
    if (!task.trim()) { setError('Please describe the task being evaluated.'); return; }

    setError(null);
    setState('loading');

    const formData = new FormData();
    formData.append('image', file);
    formData.append('task', task.trim());

    try {
      const res = await fetch('/api/evaluate', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Unknown error');
      setResult(json);
      setState('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setState('idle');
    }
  }

  function handleReset() {
    setState('idle');
    setFile(null);
    setPreview(null);
    setTask('');
    setResult(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Persona Design Evaluator</h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload a mockup + describe the task → get opinionated feedback from 3 PM personas
          </p>
        </div>

        {/* Input area — always visible unless results */}
        {state !== 'results' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6 max-w-2xl">
            <div className="space-y-4">
              <UploadArea onFileSelect={handleFileSelect} preview={preview} />
              <TaskInput value={task} onChange={setTask} />

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                onClick={handleEvaluate}
                disabled={state === 'loading'}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                  text-white text-sm font-medium rounded-lg transition-colors
                  flex items-center justify-center gap-2"
              >
                {state === 'loading' ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Evaluating...
                  </>
                ) : (
                  'Evaluate Design'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Loading skeletons */}
        {state === 'loading' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Results */}
        {state === 'results' && result && (
          <div className="space-y-6">
            {/* Results header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-medium text-gray-700">Evaluation complete</h2>
                <p className="text-xs text-gray-400 mt-0.5">Task: {task}</p>
              </div>
              <button
                onClick={handleReset}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                ← Evaluate Again
              </button>
            </div>

            {/* Screenshot + What I see */}
            <div className="flex flex-col md:flex-row gap-4">
              {preview && (
                <div className="md:w-1/2 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                  <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 bg-gray-50">
                    🖼 Evaluated screenshot
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Evaluated mockup"
                    className="w-full object-contain max-h-72 p-2"
                  />
                </div>
              )}

              {result.ui_observations && (
                <div className="md:w-1/2 rounded-xl border border-blue-200 bg-blue-50 shadow-sm p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
                    👁 What the model observed
                  </p>
                  <p className="text-sm text-blue-900 leading-relaxed">
                    {result.ui_observations}
                  </p>
                  <p className="text-xs text-blue-400 mt-3">
                    Verify this matches your screenshot before trusting the persona analysis below.
  </p>
                </div>
              )}
            </div>

            <EvaluationGrid result={result} />
          </div>
        )}
      </div>
    </div>
  );
}
