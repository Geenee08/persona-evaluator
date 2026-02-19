'use client';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function TaskInput({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        What task is being evaluated?
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. VP is trying to identify top 3 risks in under 2 minutes"
        rows={3}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          resize-none"
      />
    </div>
  );
}
