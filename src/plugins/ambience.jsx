import React, { useState } from 'react';

// Plugin de ambiente.
// Demonstra que um plugin pode alterar o TEMA global da cena espacial:
// troca o hue de acento (--accent-h) e todo o vidro, blobs, botões e
// gradientes reagem em cascata.
const MOODS = [
  { hue: 265, label: 'Nebulosa', dot: 'hsl(265 95% 66%)' },
  { hue: 195, label: 'Ciano polar', dot: 'hsl(195 95% 60%)' },
  { hue: 330, label: 'Magenta', dot: 'hsl(330 95% 64%)' },
  { hue: 150, label: 'Aurora verde', dot: 'hsl(150 85% 55%)' },
  { hue: 25, label: 'Sol laranja', dot: 'hsl(25 95% 60%)' },
];

function MoodSwitcher({ api }) {
  const [index, setIndex] = useState(0);
  const next = () => {
    const n = (index + 1) % MOODS.length;
    setIndex(n);
    api.setAccent(MOODS[n].hue);
  };
  const mood = MOODS[index];

  return (
    <button
      onClick={next}
      className="btn-ghost !px-3.5 !py-2"
      title={`Ambiente: ${mood.label} — clique para trocar`}
      aria-label="Trocar ambiente de cor"
    >
      <span
        className="h-4 w-4 rounded-full transition-colors duration-500"
        style={{ background: mood.dot, boxShadow: `0 0 12px ${mood.dot}` }}
      />
    </button>
  );
}

export default {
  name: 'ambience',
  version: '1.0.0',
  description: 'Troca o clima de cor de toda a cena espacial',
  setup(api) {
    api.contribute('header:actions', () => <MoodSwitcher api={api} />, -10);
  },
};
