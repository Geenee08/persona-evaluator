import { AzureOpenAI } from 'openai';
import { EvaluationResult, PersonaEvaluation, PartialPersonaResponse } from '@/types';
import { generatePersonaSystemPrompt, PERSONAS } from './personas';
import type { FigmaFrame } from './figma';

const client = new AzureOpenAI({
  endpoint: process.env.AZURE_OPENAI_ENDPOINT!,
  apiKey: process.env.AZURE_OPENAI_API_KEY!,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION ?? '2024-05-01-preview',
  deployment: process.env.AZURE_OPENAI_DEPLOYMENT ?? 'gpt-4o',
});

type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string; detail: 'high' } };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function parsePersonaResponse(raw: string, personaId: string): PartialPersonaResponse {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`[${personaId}] Failed to parse JSON: ${cleaned.slice(0, 200)}`);
  }

  const p = parsed as Record<string, unknown>;

  if (!p.scores || typeof p.scores !== 'object') {
    throw new Error(`[${personaId}] Missing scores object`);
  }
  if (!p.sections || typeof p.sections !== 'object') {
    throw new Error(`[${personaId}] Missing sections object`);
  }

  const scores = p.scores as Record<string, unknown>;
  const sections = p.sections as Record<string, unknown>;

  const validTones = ['frustrated', 'skeptical', 'neutral', 'cautious', 'satisfied'] as const;
  const tone = validTones.includes(p.emotional_tone as (typeof validTones)[number])
    ? (p.emotional_tone as (typeof validTones)[number])
    : 'neutral';

  return {
    emotional_tone: tone,
    scores: {
      completion: clamp(Number(scores.completion ?? 5), 0, 10),
      efficiency_ratio: Math.max(1.0, Number(scores.efficiency_ratio ?? 2.0)),
      cognitive_load_avg: clamp(Number(scores.cognitive_load_avg ?? 3), 1, 5),
      time_to_value_seconds: Math.max(0, Number(scores.time_to_value_seconds ?? 60)),
      satisfaction: clamp(Number(scores.satisfaction ?? 5), 1, 10),
      likelihood_to_adopt: clamp(Number(scores.likelihood_to_adopt ?? 5), 1, 10),
      nps: clamp(Number(scores.nps ?? 0), -100, 100),
    },
    sections: {
      jtbd_completion: String(sections.jtbd_completion ?? ''),
      cognitive_load: String(sections.cognitive_load ?? ''),
      efficiency: String(sections.efficiency ?? ''),
      mental_model: String(sections.mental_model ?? ''),
      frame_diagnostics: String(sections.frame_diagnostics ?? ''),
      emotional_journey: String(sections.emotional_journey ?? ''),
      recommendations: String(sections.recommendations ?? ''),
      comparative: String(sections.comparative ?? ''),
    },
  };
}

function mergePersona(partial: PartialPersonaResponse, index: number): PersonaEvaluation {
  const def = PERSONAS[index];
  return {
    id: def.id,
    name: def.name,
    role: def.role,
    role_type: def.role_type,
    frequency: def.frequency,
    emotional_tone: partial.emotional_tone,
    scores: partial.scores,
    sections: partial.sections,
    ui_observations: '',
  };
}

function makeFailurePlaceholder(index: number, reason: string): PersonaEvaluation {
  const def = PERSONAS[index];
  return {
    id: def.id,
    name: def.name,
    role: def.role,
    role_type: def.role_type,
    frequency: def.frequency,
    emotional_tone: 'neutral',
    scores: {
      completion: -1,
      efficiency_ratio: 0,
      cognitive_load_avg: 0,
      time_to_value_seconds: 0,
      satisfaction: 0,
      likelihood_to_adopt: 0,
      nps: 0,
    },
    sections: {
      jtbd_completion: '',
      cognitive_load: '',
      efficiency: '',
      mental_model: '',
      frame_diagnostics: '',
      emotional_journey: '',
      recommendations: reason,
      comparative: '',
    },
    ui_observations: '',
  };
}

async function callPersonaAPI(
  systemPrompt: string,
  userContent: ContentPart[],
  personaId: string
): Promise<PartialPersonaResponse> {
  const response = await client.chat.completions.create({
    model: process.env.AZURE_OPENAI_DEPLOYMENT ?? 'gpt-4o',
    max_tokens: 3000,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
  });

  const raw = response.choices[0]?.message?.content ?? '';
  return parsePersonaResponse(raw, personaId);
}

export async function evaluateDesign(
  imageBase64: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif',
  task: string
): Promise<EvaluationResult> {
  const userContent: ContentPart[] = [
    { type: 'text', text: `Task context: ${task}` },
    {
      type: 'image_url',
      image_url: {
        url: `data:${mediaType};base64,${imageBase64}`,
        detail: 'high',
      },
    },
  ];

  const settled = await Promise.allSettled(
    PERSONAS.map((persona, index) =>
      callPersonaAPI(
        generatePersonaSystemPrompt(persona, 'screenshot'),
        userContent,
        persona.id
      ).then((partial) => mergePersona(partial, index))
    )
  );

  const personas: PersonaEvaluation[] = settled.map((result, index) => {
    if (result.status === 'fulfilled') return result.value;
    return makeFailurePlaceholder(
      index,
      result.reason instanceof Error ? result.reason.message : String(result.reason)
    );
  });

  return { ui_observations: '', personas };
}

export async function evaluateFlow(
  frames: FigmaFrame[],
  task: string
): Promise<EvaluationResult> {
  const frameList = frames.map((f, i) => `Frame ${i + 1}: "${f.name}"`).join(', ');

  const imageBlocks: ContentPart[] = frames.map((f) => ({
    type: 'image_url',
    image_url: {
      url: `data:image/png;base64,${f.imageBase64}`,
      detail: 'high',
    },
  }));

  const userContent: ContentPart[] = [
    {
      type: 'text',
      text: `Task context: ${task}\n\nI am providing ${frames.length} frames from a Figma prototype in sequential flow order: ${frameList}. Analyze the complete user flow end-to-end.`,
    },
    ...imageBlocks,
  ];

  const settled = await Promise.allSettled(
    PERSONAS.map((persona, index) =>
      callPersonaAPI(
        generatePersonaSystemPrompt(persona, 'flow'),
        userContent,
        persona.id
      ).then((partial) => mergePersona(partial, index))
    )
  );

  const personas: PersonaEvaluation[] = settled.map((result, index) => {
    if (result.status === 'fulfilled') return result.value;
    return makeFailurePlaceholder(
      index,
      result.reason instanceof Error ? result.reason.message : String(result.reason)
    );
  });

  return { ui_observations: '', personas };
}
