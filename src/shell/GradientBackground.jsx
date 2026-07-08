import React, { useEffect, useRef } from 'react';

// Ícones decorativos distribuídos em camadas de profundidade.
// depth controla o fator de parallax (mais perto = move mais e é mais nítido).
const floaters = [
  { icon: '🎮', x: '6%',  y: '18%', size: 'text-5xl', depth: 0.9,  blur: '',            opacity: 'opacity-35', dur: '7s',  delay: '0s' },
  { icon: '⌨️', x: '88%', y: '14%', size: 'text-4xl', depth: 0.65, blur: '',            opacity: 'opacity-30', dur: '9s',  delay: '1.2s' },
  { icon: '🎧', x: '12%', y: '68%', size: 'text-6xl', depth: 1.1,  blur: '',            opacity: 'opacity-30', dur: '8s',  delay: '0.6s' },
  { icon: '🖱️', x: '80%', y: '58%', size: 'text-5xl', depth: 0.8,  blur: '',            opacity: 'opacity-35', dur: '10s', delay: '2s' },
  { icon: '📱', x: '30%', y: '8%',  size: 'text-3xl', depth: 0.4,  blur: 'blur-[2px]',  opacity: 'opacity-20', dur: '11s', delay: '0.3s' },
  { icon: '⚡', x: '64%', y: '26%', size: 'text-2xl', depth: 0.3,  blur: 'blur-[2px]',  opacity: 'opacity-20', dur: '12s', delay: '1.8s' },
  { icon: '🔋', x: '44%', y: '82%', size: 'text-3xl', depth: 0.45, blur: 'blur-[1px]',  opacity: 'opacity-20', dur: '9s',  delay: '2.4s' },
  { icon: '🕹️', x: '93%', y: '80%', size: 'text-4xl', depth: 0.7,  blur: '',            opacity: 'opacity-25', dur: '8s',  delay: '0.9s' },
  { icon: '🎙️', x: '52%', y: '46%', size: 'text-2xl', depth: 0.25, blur: 'blur-[3px]',  opacity: 'opacity-15', dur: '13s', delay: '3s' },
  { icon: '❄️', x: '22%', y: '38%', size: 'text-2xl', depth: 0.35, blur: 'blur-[2px]',  opacity: 'opacity-15', dur: '10s', delay: '1.5s' },
];

// Gradiente dinâmico + camadas de ícones com parallax controlado pelo cursor.
export default function GradientBackground() {
  const layerRefs = useRef([]);

  useEffect(() => {
    let raf = 0;
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        layerRefs.current.forEach((el, i) => {
          if (!el) return;
          const d = floaters[i].depth;
          el.style.transform = `translate3d(${(-nx * 42 * d).toFixed(1)}px, ${(-ny * 30 * d).toFixed(1)}px, 0)`;
        });
      });
    };
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="bg-stage" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      {floaters.map((f, i) => (
        <div
          key={i}
          ref={(el) => (layerRefs.current[i] = el)}
          className="float-layer"
          style={{ left: f.x, top: f.y }}
        >
          <span
            className={`floaty select-none ${f.size} ${f.blur} ${f.opacity}`}
            style={{ '--dur': f.dur, '--delay': f.delay }}
          >
            {f.icon}
          </span>
        </div>
      ))}
    </div>
  );
}
