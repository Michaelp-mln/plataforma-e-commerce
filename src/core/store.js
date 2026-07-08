import { useSyncExternalStore } from 'react';
import { bus } from './eventBus.js';

// Mini-store observável com persistência opcional em localStorage.
// Usado pelo shell (carrinho) e também pelos plugins (wishlist, promo…),
// para que cada módulo seja dono do próprio estado.
export function createStore(initial, persistKey) {
  let state = initial;

  if (persistKey) {
    try {
      const raw = localStorage.getItem(persistKey);
      if (raw) state = { ...initial, ...JSON.parse(raw) };
    } catch {
      /* storage indisponível — segue com o estado inicial */
    }
  }

  const subscribers = new Set();

  return {
    get: () => state,
    set(patch) {
      const next = typeof patch === 'function' ? patch(state) : patch;
      state = { ...state, ...next };
      if (persistKey) {
        try {
          localStorage.setItem(persistKey, JSON.stringify(state));
        } catch {
          /* quota/anônimo — estado segue só em memória */
        }
      }
      subscribers.forEach((fn) => fn());
    },
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
}

export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.get);
}

// --------------------------------------------------------------------------
// Carrinho — estado compartilhado entre os micro-frontends via shell
// --------------------------------------------------------------------------
export const cartStore = createStore({ items: [] }, 'nebula.cart');

export const cartActions = {
  add(product, qty = 1) {
    cartStore.set((s) => {
      const existing = s.items.find((i) => i.id === product.id);
      const items = existing
        ? s.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i))
        : [...s.items, { id: product.id, qty }];
      return { items };
    });
    bus.emit('cart:add', { product, qty });
  },

  setQty(id, qty) {
    cartStore.set((s) => ({
      items:
        qty <= 0
          ? s.items.filter((i) => i.id !== id)
          : s.items.map((i) => (i.id === id ? { ...i, qty } : i)),
    }));
  },

  remove(id) {
    cartStore.set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clear() {
    cartStore.set({ items: [] });
    bus.emit('cart:clear');
  },
};

export function cartCount(state) {
  return state.items.reduce((sum, i) => sum + i.qty, 0);
}

export const formatBRL = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
