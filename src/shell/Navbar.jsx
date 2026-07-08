import React from 'react';
import { PluginSlot } from '../core/pluginManager.jsx';
import { cartStore, useStore, cartCount } from '../core/store.js';

const links = [
  { href: '#/', label: 'Início' },
  { href: '#/categoria/gamer', label: 'Gamer' },
  { href: '#/categoria/mobile', label: 'Mobile' },
];

export default function Navbar({ currentPath }) {
  const cart = useStore(cartStore);
  const count = cartCount(cart);

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav className="glass flex w-full max-w-5xl items-center gap-2 !rounded-full px-4 py-2.5 sm:gap-4 sm:px-6">
        <a href="#/" className="flex items-center gap-2.5 pr-1">
          <span
            className="grid h-8 w-8 place-items-center rounded-full text-sm font-black text-white shadow-lg"
            style={{
              background:
                'linear-gradient(135deg, hsl(var(--accent-h) 95% 64%), hsl(calc(var(--accent-h) + 50) 90% 55%))',
              boxShadow: '0 6px 20px -4px var(--accent-glow)',
            }}
          >
            N
          </span>
          <span className="hidden text-[15px] font-bold tracking-tight sm:block">
            Nebula<span className="opacity-50">Store</span>
          </span>
        </a>

        <div className="flex flex-1 items-center gap-1 sm:gap-2">
          {links.map((l) => {
            const active =
              l.href === '#/' ? currentPath === '/' : currentPath === l.href.slice(1);
            return (
              <a
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-white/12 text-white shadow-[0_0_18px_-6px_var(--accent-glow)]'
                    : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* ponto de extensão: plugins injetam ações no header */}
          <PluginSlot slot="header:actions" />

          <a
            href="#/carrinho"
            className="btn-ghost relative !px-3.5 !py-2"
            aria-label="Carrinho"
          >
            <span className="text-base leading-none">🛒</span>
            {count > 0 && (
              <span className="badge-glow absolute -right-1.5 -top-1.5 min-w-5 justify-center !px-1.5 !py-0.5 text-[10px]">
                {count}
              </span>
            )}
          </a>
        </div>
      </nav>
    </header>
  );
}
