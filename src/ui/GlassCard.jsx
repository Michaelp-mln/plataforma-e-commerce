import React, { useRef, useCallback } from 'react';

// Hook de tilt 3D: converte a posição do cursor em rotateX/rotateY
// e alimenta o brilho especular (--mx/--my) que percorre o vidro.
export function useTilt(maxDeg = 9) {
  const ref = useRef(null);

  const onMouseMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
      el.style.setProperty('--rx', `${((0.5 - py) * maxDeg).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * maxDeg).toFixed(2)}deg`);
      el.style.setProperty('--pop', '1');
    },
    [maxDeg]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--pop', '0');
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

export default function GlassCard({ children, className = '', maxDeg = 9, as: Tag = 'div', ...rest }) {
  const tilt = useTilt(maxDeg);
  return (
    <Tag
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className={`glass tilt ${className}`}
      {...rest}
    >
      <span className="glare" aria-hidden="true" />
      {children}
    </Tag>
  );
}
