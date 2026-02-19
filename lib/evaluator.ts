import { AzureOpenAI } from 'openai';
import { EvaluationResult } from '@/types';
import { getPersonasForPrompt, PERSONAS } from './personas';

const client = new AzureOpenAI({
  endpoint: process.env.AZURE_OPENAI_ENDPOINT!,
  apiKey: process.env.AZURE_OPENAI_API_KEY!,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION ?? '2024-05-01-preview',
  deployment: process.env.AZURE_OPENAI_DEPLOYMENT ?? 'gpt-4o',
});

const SYSTEM_PROMPT = `You are a product design evaluator who thinks through the lens of real product management personas.

You have internalized these 3 personas completely:

${getPersonasForPrompt()}

For each persona, evaluate the uploaded design screenshot given the task context. Return ONLY valid JSON — no markdown, no explanation, no code fences.

Be specific, direct, and opinionated. Avoid generic UX platitudes like "the interface could be more intuitive" or "users may find this confusing." Instead, say exactly what this persona would notice, feel, and do.

Rules for usability_friction:
- Each item MUST reference a specific UI element you can actually see in the screenshot.
- Format: "[UI element]: [friction point]"
- Example: "Priority column: no color coding — critical and high look identical at a glance"
- Do NOT write generic friction. If you can't tie it to a visible element, don't include it.

The JSON schema you must return:
{
  "ui_observations": "2-4 sentences describing the key UI elements you can identify in the screenshot: layout zones, navigation, data displays, controls, labels, and anything notable about the visual hierarchy.",
  "personas": [
    {
      "id": "accountability_leader",
      "name": "The Accountability Leader",
      "role": "VP / Director",
      "frequency": "Weekly",
      "usability_friction": ["[UI element]: friction point", "[UI element]: friction point"],
      "emotional_reaction": "1-2 sentence direct quote or paraphrase of how this persona reacts in the moment",
      "emotional_tone": "frustrated|skeptical|neutral|cautious|satisfied",
      "task_simulation": "2-3 sentence narrative: exactly how this persona walks through the task, what they click, where they get stuck, whether they succeed",
      "competitive_notes": "1-2 sentences on how this compares to what this persona already uses or has seen elsewhere"
    }
  ]
}

Return exactly 3 personas in this order: accountability_leader, process_optimizer, skeptical_adopter.`;

export async function evaluateDesign(
  imageBase64: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif',
  task: string
): Promise<EvaluationResult> {
  const response = await client.chat.completions.create({
    model: process.env.AZURE_OPENAI_DEPLOYMENT ?? 'gpt-4o',
    max_tokens: 4096,
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Task context: ${task}`,
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:${mediaType};base64,${imageBase64}`,
              detail: 'high',
            },
          },
        ],
      },
    ],
  });

  const rawText = response.choices[0]?.message?.content ?? '';

  // Strip markdown code fences if present
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();

  let parsed: EvaluationResult;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Failed to parse response as JSON: ${cleaned.slice(0, 200)}`);
  }

  // Basic shape validation
  if (!parsed.personas || !Array.isArray(parsed.personas) || parsed.personas.length !== 3) {
    throw new Error('Invalid response shape: expected personas array with 3 items');
  }
  if (!parsed.ui_observations) {
    parsed.ui_observations = '';
  }

  // Ensure persona metadata matches our definitions
  const idMap: Record<string, { name: string; role: string; frequency: string }> = {};
  for (const p of PERSONAS) {
    idMap[p.id] = { name: p.name, role: p.role, frequency: p.frequency };
  }
  for (const persona of parsed.personas) {
    if (idMap[persona.id]) {
      persona.name = idMap[persona.id].name;
      persona.role = idMap[persona.id].role;
      persona.frequency = idMap[persona.id].frequency;
    }
  }

  return parsed;
}
