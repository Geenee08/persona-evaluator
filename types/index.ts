export type EmotionalTone = 'frustrated' | 'skeptical' | 'neutral' | 'cautious' | 'satisfied';

export interface PersonaEvaluation {
  id: string;
  name: string;
  role: string;
  frequency: string;
  usability_friction: string[];
  emotional_reaction: string;
  emotional_tone: EmotionalTone;
  task_simulation: string;
  competitive_notes: string;
}

export interface EvaluationResult {
  ui_observations: string;
  personas: PersonaEvaluation[];
}

export interface PersonaDefinition {
  id: string;
  name: string;
  role: string;
  frequency: string;
  core_frustration: string;
  success_looks_like: string;
  mental_model: string;
}
