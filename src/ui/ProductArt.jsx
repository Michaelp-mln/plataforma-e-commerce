import React from 'react';

// Vitrine "holográfica" do produto: tile com gradiente na cor do produto,
// halo pulsante e o ícone flutuando numa camada 3D acima do vidro.
const sizes = {
  sm: { tile: 'h-36', emoji: 'text-6xl' },
  md: { tile: 'h-44', emoji: 'text-7xl' },
  lg: { tile: 'h-80 md:h-96', emoji: 'text-[9rem]' },
};

export default function ProductArt({ product, size = 'md', depth = 'depth-2' }) {
  const s = sizes[size] ?? sizes.md;
  return (
    <div className={`art w-full ${s.tile}`} style={{ '--hue': product.hue }}>
      <span className="art-halo" aria-hidden="true" />
      <span className={`art-emoji ${s.emoji} ${depth}`} role="img" aria-label={product.name}>
        {product.emoji}
      </span>
    </div>
  );
}
