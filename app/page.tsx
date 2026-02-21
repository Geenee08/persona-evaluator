'use client';

import { useState } from 'react';
import UploadArea from '@/components/UploadArea';
import TaskInput from '@/components/TaskInput';
import EvaluationGrid from '@/components/EvaluationGrid';
import { EvaluationResult } from '@/types';

type AppState = 'idle' | 'loading' | 'results';
type InputMode = 'screenshot' | 'figma';

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden animate-pulse">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-1.5" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
          <div className="h-5 bg-gray-200 rounded w-10" />
        </div>
        <div className="mt-2 h-5 bg-gray-200 rounded-full w-20" />
      </div>
      {/* Score grid */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="h-3 bg-gray-200 rounded w-1/4 mb-2" />
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-3 bg-gray-100 rounded w-20" />
              <div className="h-3 bg-gray-200 rounded w-10" />
            </div>
          ))}
          <div className="col-span-2 border-t border-gray-100 pt-2 mt-1 flex justify-between">
            <div className="h-3 bg-gray-100 rounded w-10" />
            <div className="h-3 bg-gray-200 rounded w-10" />
          </div>
        </div>
      </div>
      {/* Accordion stubs */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div key={i} className="px-4 py-2.5 border-b border-gray-100 last:border-b-0 flex items-center justify-between">
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-100 rounded w-4" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<AppState>('idle');
  const [mode, setMode] = useState<InputMode>('screenshot');

  // Screenshot mode
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Figma mode
  const [figmaUrl, setFigmaUrl] = useState('');

  const [task, setTask] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFileSelect(f: File) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  }

  function handleModeSwitch(next: InputMode) {
    setMode(next);
    setError(null);
  }

  async function handleEvaluate() {
    if (!task.trim()) { setError('Please describe the task being evaluated.'); return; }

    if (mode === 'screenshot') {
      if (!file) { setError('Please upload a screenshot.'); return; }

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
    } else {
      if (!figmaUrl.trim()) { setError('Please paste a Figma prototype URL.'); return; }

      setError(null);
      setState('loading');

      try {
        const res = await fetch('/api/figma-evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ figmaUrl: figmaUrl.trim(), task: task.trim() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Unknown error');
        setResult(json);
        setState('results');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setState('idle');
      }
    }
  }

  function handleReset() {
    setState('idle');
    setFile(null);
    setPreview(null);
    setFigmaUrl('');
    setTask('');
    setResult(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Persona Design Evaluator</h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload a mockup or paste a Figma prototype → get opinionated feedback from 3 PM personas
          </p>
        </div>

        {/* Input area */}
        {state !== 'results' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6 max-w-2xl">
            {/* Mode tabs */}
            <div className="flex gap-1 mb-5 bg-gray-100 rounded-lg p-1 w-fit">
              <button
                onClick={() => handleModeSwitch('screenshot')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  mode === 'screenshot'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                📷 Screenshot
              </button>
              <button
                onClick={() => handleModeSwitch('figma')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  mode === 'figma'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                🎨 Figma Prototype
              </button>
            </div>

            <div className="space-y-4">
              {mode === 'screenshot' ? (
                <UploadArea onFileSelect={handleFileSelect} preview={preview} />
              ) : (
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">Figma prototype URL</label>
                  <input
                    type="url"
                    value={figmaUrl}
                    onChange={(e) => setFigmaUrl(e.target.value)}
                    placeholder="https://www.figma.com/proto/..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-400">
                    The app will walk the prototype flow and extract all connected frames automatically.
                  </p>
                </div>
              )}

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
                    {mode === 'figma' ? 'Fetching frames & evaluating...' : 'Evaluating...'}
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

            {/* Figma frame strip */}
            {result.frames && result.frames.length > 0 && (
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 bg-gray-50">
                  🎨 Prototype flow — {result.frames.length} frame{result.frames.length !== 1 ? 's' : ''} analyzed
                </p>
                <div className="flex gap-3 overflow-x-auto p-3">
                  {result.frames.map((frame, i) => (
                    <div key={frame.id} className="flex-shrink-0 flex flex-col items-center gap-1.5">
                      <div className="relative">
                        <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium z-10">
                          {i + 1}
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={frame.imageUrl}
                          alt={frame.name}
                          className="w-40 h-28 object-cover rounded-lg border border-gray-200"
                        />
                      </div>
                      <span className="text-xs text-gray-500 max-w-[160px] truncate text-center">{frame.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Single screenshot + observations */}
            {!result.frames && (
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
                    <p className="text-sm text-blue-900 leading-relaxed">{result.ui_observations}</p>
                    <p className="text-xs text-blue-400 mt-3">
                      Verify this matches your screenshot before trusting the persona analysis below.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Observations for Figma mode */}
            {result.frames && result.ui_observations && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
                  👁 What the model observed
                </p>
                <p className="text-sm text-blue-900 leading-relaxed">{result.ui_observations}</p>
                <p className="text-xs text-blue-400 mt-3">
                  Verify this matches the frames above before trusting the persona analysis below.
                </p>
              </div>
            )}

            <EvaluationGrid result={result} />
          </div>
        )}
      </div>
    </div>
  );
}
