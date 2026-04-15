import React from 'react';

interface Props {
  title:   string;
  phase:   string;
  bullets: string[];
}

export function ComingSoon({ title, phase, bullets }: Props) {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">{title}</h1>
        <p className="text-navy-400 text-sm mt-1">
          Phase {phase} — implementation pending
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400 text-sm font-medium mb-3 uppercase tracking-wider">
          What ships in Phase {phase}
        </p>
        <ul className="space-y-2">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2 text-gray-300 text-sm">
              <span className="mt-0.5 text-navy-400">▸</span>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
