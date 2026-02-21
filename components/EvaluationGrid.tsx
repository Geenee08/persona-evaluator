'use client';

import { useState } from 'react';
import { EvaluationResult, PersonaScores } from '@/types';
import PersonaCard from './PersonaCard';
import {
  scoreColor,
  efficiencyColor,
  cognitiveLoadColor,
  npsColor,
  timeColor,
  ScoreColor,
} from '@/lib/scoreColors';

interface Props {
  result: EvaluationResult;
}

interface ScoreRow {
  key: keyof PersonaScores;
  label: string;
  format: (v: number) => string;
  colorFn: (v: number) => ScoreColor;
}

const SCORE_ROWS: ScoreRow[] = [
  { key: 'completion',            label: 'Completion',    format: (v) => `${v}/10`,                              colorFn: scoreColor },
  { key: 'efficiency_ratio',      label: 'Efficiency',    format: (v) => `${v.toFixed(1)}x`,                    colorFn: efficiencyColor },
  { key: 'cognitive_load_avg',    label: 'Cog Load',      format: (v) => `${v.toFixed(1)}/5`,                   colorFn: cognitiveLoadColor },
  { key: 'time_to_value_seconds', label: 'Time to Value', format: (v) => `${v}s`,                               colorFn: () => timeColor() },
  { key: 'satisfaction',          label: 'Satisfaction',  format: (v) => `${v}/10`,                             colorFn: scoreColor },
  { key: 'likelihood_to_adopt',   label: 'Adoption',      format: (v) => `${v}/10`,                             colorFn: scoreColor },
  { key: 'nps',                   label: 'NPS',           format: (v) => `${v > 0 ? '+' : ''}${v}`,            colorFn: npsColor },
];

export default function EvaluationGrid({ result }: Props) {
  const [activeTab, setActiveTab] = useState(0);
  const personas = result.personas;

  return (
    <div className="space-y-6">
      {/* Scores overview table */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <p className="px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 bg-gray-50">
          Scores Overview
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-2 text-gray-500 font-medium w-32">Metric</th>
                {personas.map((p) => (
                  <th key={p.id} className="text-center px-3 py-2 text-gray-700 font-semibold whitespace-nowrap">
                    {p.name.replace('The ', '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {SCORE_ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-500 font-medium whitespace-nowrap">{row.label}</td>
                  {personas.map((p) => {
                    if (p.scores.completion === -1) {
                      return (
                        <td key={p.id} className="px-3 py-2 text-center text-red-400 font-medium">
                          —
                        </td>
                      );
                    }
                    const value = p.scores[row.key];
                    const c = row.colorFn(value);
                    return (
                      <td key={p.id} className={`px-3 py-2 text-center font-semibold ${c.text}`}>
                        {row.format(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabbed persona cards */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-200 bg-gray-50 overflow-x-auto">
          {personas.map((persona, i) => {
            const isFailure = persona.scores.completion === -1;
            const isActive = activeTab === i;
            return (
              <button
                key={persona.id}
                onClick={() => setActiveTab(i)}
                className={`flex-shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? 'border-blue-600 text-blue-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{persona.name.replace('The ', '')}</span>
                {isFailure ? (
                  <span className="ml-1.5 text-xs text-red-500">Failed</span>
                ) : (
                  <span className={`ml-1.5 text-xs ${npsColor(persona.scores.nps).text}`}>
                    NPS {persona.scores.nps > 0 ? '+' : ''}{persona.scores.nps}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="p-4">
          {personas[activeTab] && (
            <PersonaCard persona={personas[activeTab]} />
          )}
        </div>
      </div>
    </div>
  );
}
