import React, { useState } from 'react';
import GlassCard from '../../ui/GlassCard.jsx';
import ProductArt from '../../ui/ProductArt.jsx';
import { PluginSlot } from '../../core/pluginManager.jsx';
import { products, categories } from '../../data/products.js';
import { cartActions, formatBRL } from '../../core/store.js';

function Stars({ rating }) {
  return (
    <span className="text-xs text-amber-300/90" aria-label={`${rating} de 5`}>
      {'★'.repeat(Math.round(rating))}
      <span className="text-white/25">{'★'.repeat(5 - Math.round(rating))}</span>
    </span>
  );
}

function ProductCard({ product }) {
  const open = () => (location.hash = `/produto/${product.id}`);
  return (
    <GlassCard className="group flex cursor-pointer flex-col p-4" onClick={open}>
      <div className="relative">
        <ProductArt product={product} size="md" />
        <div className="absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1.5">
          {product.hot && <span className="badge-glow">🔥 Em alta</span>}
          {/* plugins injetam badges (ex.: % de desconto) */}
          <PluginSlot slot="product-card:badge" context={{ product }} />
        </div>
        <div
          className="absolute right-2.5 top-2.5 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          {/* plugins injetam ações rápidas (ex.: wishlist) */}
          <PluginSlot slot="product-card:actions" context={{ product }} />
        </div>
      </div>

      <div className="depth-1 mt-4 flex flex-1 flex-col">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight">
            {product.name}
          </h3>
          <Stars rating={product.rating} />
        </div>
        <p className="mb-4 text-xs leading-relaxed text-white/50">{product.tagline}</p>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            {product.oldPrice && (
              <p className="text-[11px] text-white/35 line-through">
                {formatBRL(product.oldPrice)}
              </p>
            )}
            <p className="text-lg font-bold tracking-tight">{formatBRL(product.price)}</p>
          </div>
          <button
            className="btn-primary !px-4 !py-2 !text-xs"
            onClick={(e) => {
              e.stopPropagation();
              cartActions.add(product);
            }}
          >
            + Adicionar
          </button>
        </div>
      </div>
    </GlassCard>
  );
}

function Hero() {
  return (
    <section className="relative mb-14 pt-6 text-center">
      <span className="badge-glow mb-6 inline-flex">✦ Nova coleção espacial 2026</span>
      <h1 className="mx-auto max-w-3xl text-5xl font-black leading-[1.05] tracking-tighter md:text-7xl">
        Periféricos de <span className="text-aurora">outra dimensão</span>
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/55 md:text-lg">
        Setup gamer e acessórios mobile com design que parece flutuar.
        Vidro, luz e profundidade — inspirado na computação espacial.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a href="#catalogo" className="btn-primary">Explorar catálogo</a>
        <a href="#/categoria/gamer" className="btn-ghost">🎮 Setup gamer</a>
      </div>
      {/* plugins podem pendurar banners na home */}
      <div className="mt-10 flex justify-center">
        <PluginSlot slot="home:banner" />
      </div>
    </section>
  );
}

// MFE de catálogo — dono da vitrine, hero e filtros.
export default function CatalogMfe({ params = {} }) {
  const [filter, setFilter] = useState(params.cat ?? 'todos');
  const visible =
    filter === 'todos' ? products : products.filter((p) => p.category === filter);

  return (
    <div>
      {!params.cat && <Hero />}

      <section id="catalogo" className="scroll-mt-32">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">
            {filter === 'gamer' && '🎮 Periféricos Gamer'}
            {filter === 'mobile' && '📱 Acessórios Mobile'}
            {filter === 'todos' && 'Catálogo completo'}
            <span className="ml-3 align-middle text-xs font-medium text-white/40">
              {visible.length} produtos
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                className={`chip ${filter === c.id ? 'chip-active' : ''}`}
                onClick={() => setFilter(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
