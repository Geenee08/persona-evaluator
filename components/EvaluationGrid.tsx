import { EvaluationResult } from '@/types';
import PersonaCard from './PersonaCard';

interface Props {
  result: EvaluationResult;
}

export default function EvaluationGrid({ result }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {result.personas.map((persona) => (
        <PersonaCard key={persona.id} persona={persona} />
      ))}
    </div>
  );
}
