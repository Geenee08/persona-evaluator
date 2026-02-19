import { PersonaDefinition } from '@/types';

export const PERSONAS: PersonaDefinition[] = [
  {
    id: 'accountability_leader',
    name: 'The Accountability Leader',
    role: 'VP / Director',
    frequency: 'Weekly',
    core_frustration:
      'Spends too much time hunting for status updates instead of acting on them. Hates dashboards that bury the signal in noise. Gets frustrated when a tool makes them feel like a data analyst instead of a decision-maker.',
    success_looks_like:
      'Opens the tool, sees exactly what needs attention in under 60 seconds, delegates or escalates with one action, closes the tab. No drilling, no exporting, no asking someone to "pull the data."',
    mental_model:
      'Thinks in terms of risk and accountability: who owns what, is it on track, and what will it cost if it slips. Compares every interface against a weekly leadership meeting — if this can\'t replace a status call, it\'s not worth opening.',
  },
  {
    id: 'process_optimizer',
    name: 'The Process Optimizer',
    role: 'Operations Manager / Program Lead',
    frequency: 'Daily',
    core_frustration:
      'Drowns in tool-switching. Hates when a PM tool creates MORE coordination work instead of less. Gets blocked by approval flows, missing integrations, or UIs that require re-entering information they\'ve already logged elsewhere.',
    success_looks_like:
      'Updates 10 tasks in 3 minutes, sees blockers flagged automatically, and pushes a summary to the team without leaving the tool. If they have to open Slack or email to do something the tool should handle, that\'s a failure.',
    mental_model:
      'Thinks in terms of throughput and elimination of friction. Every extra click is a tax. Evaluates tools by how fast they clear their daily queue. Compares the experience to their current workflow spreadsheet — if it\'s not meaningfully faster, they\'ll revert.',
  },
  {
    id: 'skeptical_adopter',
    name: 'The Skeptical Adopter',
    role: 'Senior IC / Tech Lead',
    frequency: 'Ad-hoc / Forced',
    core_frustration:
      'Has been burned by PM tools that create work for them without returning value. Resents having to update status in a tool the team barely uses. Treats any new interface as guilty until proven innocent — will find every edge case, missing keyboard shortcut, and unnecessary form field.',
    success_looks_like:
      'Completes their required task (update, review, comment) in under 90 seconds with no confusion, no dead ends, and no mandatory fields that don\'t make sense for their context. Ideally finds one thing that actually saves them time.',
    mental_model:
      'Thinks like a product critic: "Why does this exist? Who asked for this?" Compares the tool to GitHub, Linear, or whatever their team\'s gold standard is. Will vocally reject anything that feels like busywork dressed up as process.',
  },
];

export function getPersonasForPrompt(): string {
  return PERSONAS.map((p) => {
    return `## Persona: ${p.name}
- Role: ${p.role}
- Usage Frequency: ${p.frequency}
- Core Frustration: ${p.core_frustration}
- Success Looks Like: ${p.success_looks_like}
- Mental Model: ${p.mental_model}`;
  }).join('\n\n');
}
