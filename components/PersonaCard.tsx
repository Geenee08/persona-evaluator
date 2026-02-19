import { PersonaEvaluation, EmotionalTone } from '@/types';

const TONE_STYLES: Record<EmotionalTone, { bg: string; text: string; dot: string }> = {
  frustrated: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  skeptical:  { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  neutral:    { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
  cautious:   { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  satisfied:  { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
};

interface Props {
  persona: PersonaEvaluation;
}

export default function PersonaCard({ persona }: Props) {
  const tone = TONE_STYLES[persona.emotional_tone] ?? TONE_STYLES.neutral;

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{persona.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{persona.role}</p>
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap mt-0.5">{persona.frequency}</span>
        </div>
        <div className="mt-2">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${tone.bg} ${tone.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${tone.dot}`} />
            {persona.emotional_tone}
          </span>
        </div>
      </div>

      {/* Usability Friction */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          ⚠ Usability Friction
        </p>
        <ul className="space-y-1">
          {persona.usability_friction.map((point, i) => (
            <li key={i} className="flex gap-2 text-sm text-gray-700">
              <span className="mt-1.5 w-1 h-1 rounded-full bg-gray-400 flex-shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Emotional Reaction */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          💬 Emotional Reaction
        </p>
        <p className="text-sm text-gray-700 italic">&ldquo;{persona.emotional_reaction}&rdquo;</p>
      </div>

      {/* Task Simulation */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          🎬 Task Simulation
        </p>
        <p className="text-sm text-gray-700">{persona.task_simulation}</p>
      </div>

      {/* Competitive Notes */}
      <div className="px-4 py-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          🔄 vs. Alternatives
        </p>
        <p className="text-sm text-gray-700">{persona.competitive_notes}</p>
      </div>
    </div>
  );
}
