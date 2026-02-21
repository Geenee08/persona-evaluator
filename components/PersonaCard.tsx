'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PersonaEvaluation, EmotionalTone } from '@/types';
import {
  scoreColor,
  efficiencyColor,
  cognitiveLoadColor,
  npsColor,
  timeColor,
} from '@/lib/scoreColors';

const TONE_STYLES: Record<EmotionalTone, { bg: string; text: string; dot: string }> = {
  frustrated: { bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500' },
  skeptical:  { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  neutral:    { bg: 'bg-gray-100',   text: 'text-gray-600',   dot: 'bg-gray-400' },
  cautious:   { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  satisfied:  { bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500' },
};

const ROLE_TYPE_STYLES: Record<string, string> = {
  PPM: 'bg-blue-100 text-blue-700',
  CWM: 'bg-purple-100 text-purple-700',
  IC:  'bg-indigo-100 text-indigo-700',
};

const SECTIONS = [
  { key: 'jtbd_completion',   label: 'JTBD Completion' },
  { key: 'cognitive_load',    label: 'Cognitive Load' },
  { key: 'efficiency',        label: 'Efficiency' },
  { key: 'mental_model',      label: 'Mental Model' },
  { key: 'frame_diagnostics', label: 'Frame Diagnostics' },
  { key: 'emotional_journey', label: 'Emotional Journey' },
  { key: 'recommendations',   label: 'Recommendations' },
  { key: 'comparative',       label: 'Comparative Analysis' },
] as const;

interface Props {
  persona: PersonaEvaluation;
}

export default function PersonaCard({ persona }: Props) {
  const [openSections, setOpenSections] = useState<Set<number>>(new Set([0]));

  const tone = TONE_STYLES[persona.emotional_tone] ?? TONE_STYLES.neutral;
  const roleTypeBadge = ROLE_TYPE_STYLES[persona.role_type] ?? 'bg-gray-100 text-gray-600';
  const isFailure = persona.scores.completion === -1;

  function toggleSection(index: number) {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  const scoreData = [
    { label: 'Completion',    value: `${persona.scores.completion}/10`,                        color: scoreColor(persona.scores.completion) },
    { label: 'Efficiency',    value: `${persona.scores.efficiency_ratio.toFixed(1)}x`,          color: efficiencyColor(persona.scores.efficiency_ratio) },
    { label: 'Cog Load',      value: `${persona.scores.cognitive_load_avg.toFixed(1)}/5`,       color: cognitiveLoadColor(persona.scores.cognitive_load_avg) },
    { label: 'Time to Value', value: `${persona.scores.time_to_value_seconds}s`,                color: timeColor() },
    { label: 'Satisfaction',  value: `${persona.scores.satisfaction}/10`,                       color: scoreColor(persona.scores.satisfaction) },
    { label: 'Adoption',      value: `${persona.scores.likelihood_to_adopt}/10`,                color: scoreColor(persona.scores.likelihood_to_adopt) },
  ];

  const npsVal = persona.scores.nps;
  const npsDisplay = `${npsVal > 0 ? '+' : ''}${npsVal}`;
  const npsCol = npsColor(npsVal);

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{persona.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{persona.role}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${roleTypeBadge}`}>
              {persona.role_type}
            </span>
            <span className="text-xs text-gray-400">{persona.frequency}</span>
          </div>
        </div>
        <div className="mt-2">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${tone.bg} ${tone.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${tone.dot}`} />
            {persona.emotional_tone}
          </span>
        </div>
      </div>

      {isFailure ? (
        /* Failure state */
        <div className="px-4 py-4 bg-red-50 border-l-4 border-red-500">
          <p className="text-sm font-semibold text-red-700 mb-1">Evaluation Failed</p>
          <p className="text-xs text-red-600">{persona.sections.recommendations || 'Unknown error'}</p>
        </div>
      ) : (
        <>
          {/* Score grid */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Scores</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {scoreData.map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{label}</span>
                  <span className={`text-xs font-semibold ${color.text}`}>{value}</span>
                </div>
              ))}
              {/* NPS — full width */}
              <div className="col-span-2 flex items-center justify-between border-t border-gray-100 pt-2 mt-1">
                <span className="text-xs text-gray-500">NPS</span>
                <span className={`text-xs font-semibold ${npsCol.text}`}>{npsDisplay}</span>
              </div>
            </div>
          </div>

          {/* Accordion sections */}
          <div className="divide-y divide-gray-100">
            {SECTIONS.map((section, index) => {
              const isOpen = openSections.has(index);
              const content = persona.sections[section.key];
              return (
                <div key={section.key}>
                  <button
                    onClick={() => toggleSection(index)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                      {section.label}
                    </span>
                    <span className="text-gray-400 text-xs ml-2 flex-shrink-0">{isOpen ? '▼' : '►'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4">
                      <div className="overflow-x-auto">
                        <div className="prose prose-sm max-w-none text-gray-700">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {content || '_No content available._'}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
