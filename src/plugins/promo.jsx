import React, { useState } from 'react';
import { useStore } from '../core/store.js';

// Plugin de promoções.
// Demonstra os três tipos de contribuição:
//   • UI: badge de desconto nos cards + banner na home + campo de cupom
//   • DADOS: desconto injetado no cálculo do carrinho (contributeValue)
//   • EVENTOS: avisa o host recalcular via bus 'plugins:invalidate'
const COUPONS = { NEBULA10: 0.1, SPATIAL20: 0.2 };

let promoStore;
let busRef;

function DiscountBadge({ product }) {
  if (!product.oldPrice) return null;
  const pct = Math.round((1 - product.price / product.oldPrice) * 100);
  return (
    <span className="badge-glow !bg-none !bg-emerald-500/90 shadow-[0_4px_18px_-4px_rgba(16,185,129,.7)]">
      -{pct}%
    </span>
  );
}

function HomeBanner() {
  return (
    <div className="glass flex flex-wrap items-center justify-center gap-x-3 gap-y-1 !rounded-full px-6 py-3 text-sm">
      <span className="badge-glow">SPATIAL WEEK</span>
      <span className="text-white/75">
        Até <b className="text-white">20% OFF</b> com o cupom
      </span>
      <code
        className="rounded-lg border border-dashed border-white/25 bg-white/8 px-2.5 py-0.5 font-bold tracking-widest"
        style={{ color: 'var(--accent)' }}
      >
        SPATIAL20
      </code>
    </div>
  );
}

function CouponField() {
  const state = useStore(promoStore);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const apply = () => {
    const key = code.trim().toUpperCase();
    if (COUPONS[key]) {
      promoStore.set({ code: key, pct: COUPONS[key] });
      setError('');
      busRef.emit('plugins:invalidate');
    } else {
      setError('Cupom inválido');
    }
  };

  const clear = () => {
    promoStore.set({ code: null, pct: 0 });
    busRef.emit('plugins:invalidate');
  };

  if (state.code) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm">
        <span className="text-emerald-300">
          🎟️ <b>{state.code}</b> aplicado (−{Math.round(state.pct * 100)}%)
        </span>
        <button className="text-xs text-white/40 hover:text-white" onClick={clear}>
          remover
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          className="input-glass min-w-0 flex-1 uppercase"
          placeholder="Cupom de desconto"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && apply()}
        />
        <button className="btn-ghost !px-4 !text-xs" onClick={apply}>
          Aplicar
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </div>
  );
}

export default {
  name: 'promo',
  version: '2.1.0',
  description: 'Cupons, badges de desconto e banners promocionais',
  setup(api) {
    busRef = api.bus;
    promoStore = api.createStore({ code: null, pct: 0 }, 'nebula.promo');

    api.contribute('product-card:badge', ({ product }) => <DiscountBadge product={product} />);
    api.contribute('home:banner', () => <HomeBanner />);
    api.contribute('cart:extras', () => <CouponField />);

    // contribuição de DADOS: o carrinho coleta e soma sem conhecer o plugin
    api.contributeValue('cart:discounts', ({ subtotal }) => {
      const { code, pct } = promoStore.get();
      if (!code) return [];
      return [{ label: `Cupom ${code}`, amount: -(subtotal * pct) }];
    });
  },
};
