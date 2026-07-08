import React, { useState } from 'react';
import GlassCard from '../../ui/GlassCard.jsx';
import ProductArt from '../../ui/ProductArt.jsx';
import { PluginSlot } from '../../core/pluginManager.jsx';
import { getProduct, products } from '../../data/products.js';
import { cartActions, formatBRL } from '../../core/store.js';

function Missing() {
  return (
    <div className="mx-auto max-w-lg py-24 text-center">
      <div className="glass px-10 py-14">
        <p className="mb-3 text-6xl">🔭</p>
        <h1 className="mb-2 text-2xl font-bold">Produto não encontrado</h1>
        <a href="#/" className="btn-primary mt-4">Voltar ao catálogo</a>
      </div>
    </div>
  );
}

// MFE de produto — página de detalhe com painel de vidro em duas colunas.
export default function ProductMfe({ params }) {
  const product = getProduct(params.id);
  const [added, setAdded] = useState(false);
  if (!product) return <Missing />;

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const addToCart = () => {
    cartActions.add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div>
      <a
        href="#/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        ← Voltar ao catálogo
      </a>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <GlassCard className="flex items-center justify-center p-8" maxDeg={7}>
          <div className="w-full">
            <ProductArt product={product} size="lg" depth="depth-3" />
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col p-8" maxDeg={4}>
          <div className="depth-1 flex flex-1 flex-col">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="badge-glow">
                {product.category === 'gamer' ? '🎮 Gamer' : '📱 Mobile'}
              </span>
              {product.hot && <span className="badge-glow">🔥 Em alta</span>}
              <PluginSlot slot="product-card:badge" context={{ product }} />
            </div>

            <h1 className="text-3xl font-black tracking-tight md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-white/55">{product.tagline}</p>

            <p className="mt-3 text-sm text-amber-300/90">
              {'★'.repeat(Math.round(product.rating))}
              <span className="ml-2 text-white/45">
                {product.rating} · {product.reviews.toLocaleString('pt-BR')} avaliações
              </span>
            </p>

            <div className="divider-glass my-6" />

            <ul className="space-y-2.5">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2.5 text-sm text-white/70">
                  <span style={{ color: 'var(--accent)' }}>◆</span>
                  {spec}
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">
              {product.oldPrice && (
                <p className="text-sm text-white/35 line-through">
                  {formatBRL(product.oldPrice)}
                </p>
              )}
              <div className="mb-5 flex items-end justify-between gap-3">
                <p className="text-4xl font-black tracking-tight">
                  {formatBRL(product.price)}
                </p>
                <p className="text-xs text-white/45">
                  em até 10× de {formatBRL(product.price / 10)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="btn-primary flex-1 !py-3.5" onClick={addToCart}>
                  {added ? '✓ Adicionado!' : '🛒 Adicionar ao carrinho'}
                </button>
                <span onClick={(e) => e.stopPropagation()}>
                  <PluginSlot slot="product-card:actions" context={{ product }} />
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold tracking-tight">Você também pode gostar</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <GlassCard
                key={p.id}
                className="cursor-pointer p-4"
                onClick={() => (location.hash = `/produto/${p.id}`)}
              >
                <ProductArt product={p} size="sm" depth="depth-1" />
                <div className="depth-1 mt-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-white/45">{formatBRL(p.price)}</p>
                  </div>
                  <span className="text-white/30">→</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
