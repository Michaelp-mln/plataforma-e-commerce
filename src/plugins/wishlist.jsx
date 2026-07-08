import React from 'react';
import { useStore } from '../core/store.js';

// Plugin de lista de desejos.
// Demonstra: estado próprio persistido + contribuições de UI em dois slots
// (ação no card de produto e contador no header), sem tocar no código do host.
let wishlistStore;

function HeartButton({ product }) {
  const state = useStore(wishlistStore);
  const active = state.ids.includes(product.id);
  const toggle = () =>
    wishlistStore.set((s) => ({
      ids: active ? s.ids.filter((id) => id !== product.id) : [...s.ids, product.id],
    }));

  return (
    <button
      onClick={toggle}
      aria-label={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition-all ${
        active
          ? 'border-pink-400/60 bg-pink-500/25 shadow-[0_0_18px_-4px_rgba(244,114,182,.8)]'
          : 'border-white/15 bg-white/10 hover:bg-white/20'
      }`}
    >
      <span className="text-sm leading-none">{active ? '💖' : '🤍'}</span>
    </button>
  );
}

function HeaderCounter() {
  const state = useStore(wishlistStore);
  if (state.ids.length === 0) return null;
  return (
    <span
      className="btn-ghost relative !px-3.5 !py-2"
      title={`${state.ids.length} favoritos`}
    >
      <span className="text-base leading-none">💖</span>
      <span className="badge-glow absolute -right-1.5 -top-1.5 min-w-5 justify-center !px-1.5 !py-0.5 text-[10px]">
        {state.ids.length}
      </span>
    </span>
  );
}

export default {
  name: 'wishlist',
  version: '1.0.0',
  description: 'Lista de desejos com persistência local',
  setup(api) {
    wishlistStore = api.createStore({ ids: [] }, 'nebula.wishlist');
    api.contribute('product-card:actions', ({ product }) => <HeartButton product={product} />);
    api.contribute('header:actions', () => <HeaderCounter />);
  },
};
