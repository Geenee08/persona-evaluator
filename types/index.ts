export type EmotionalTone = 'frustrated' | 'skeptical' | 'neutral' | 'cautious' | 'satisfied';

export interface PersonaScores {
  completion: number;              // 0–10; -1 = failure sentinel
  efficiency_ratio: number;        // float; lower is better (1.0 = optimal path)
  cognitive_load_avg: number;      // 1–5
  time_to_value_seconds: number;
  satisfaction: number;            // 1–10
  likelihood_to_adopt: number;     // 1–10
  nps: number;                     // -100 to +100
}

export interface PersonaSections {
  jtbd_completion: string;         // markdown
  cognitive_load: string;
  efficiency: string;
  mental_model: string;
  frame_diagnostics: string;
  emotional_journey: string;
  recommendations: string;
  comparative: string;
}

export interface PersonaEvaluation {
  id: string;
  name: string;
  role: string;
  role_type: string;
  frequency: string;
  emotional_tone: EmotionalTone;
  scores: PersonaScores;
  sections: PersonaSections;
  // kept for backwards-compat with page.tsx guard (always set to '')
  ui_observations?: string;
}

// What the model returns per call — no identity fields
export interface PartialPersonaResponse {
  emotional_tone: EmotionalTone;
  scores: PersonaScores;
  sections: PersonaSections;
}

export interface PersonaDefinition {
  id: string;
  name: string;
  role: string;
  role_type: string;               // "PPM" | "CWM" | "IC"
  frequency: string;
  trust_in_ai: 'Low' | 'Medium' | 'High';
  risk_tolerance: 'Cautious' | 'Balanced' | 'Aggressive';
  detail_preference: 'Summary' | 'Balanced' | 'Deep-dive';
  tech_savviness: 'Intermediate' | 'Expert';
  core_frustration: string;
  success_looks_like: string;
  mental_model: string;
  current_workflow: string;        // their existing tool workflow
  jtbd: string;                    // job-to-be-done statement
}

export interface FrameInfo {
  id: string;
  name: string;
  imageUrl: string;
}

export interface EvaluationResult {
  ui_observations: string;
  personas: PersonaEvaluation[];
  frames?: FrameInfo[];
}
