import React, { useEffect, useState } from 'react';
import GlassCard from '../../ui/GlassCard.jsx';
import ProductArt from '../../ui/ProductArt.jsx';
import { PluginSlot, collectValues } from '../../core/pluginManager.jsx';
import { bus } from '../../core/eventBus.js';
import { getProduct } from '../../data/products.js';
import { cartStore, cartActions, useStore, formatBRL } from '../../core/store.js';

const FREE_SHIPPING_FROM = 299;

function QtyControl({ item }) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-white/12 bg-white/5 p-1">
      <button
        className="grid h-7 w-7 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        onClick={() => cartActions.setQty(item.id, item.qty - 1)}
        aria-label="Diminuir"
      >
        −
      </button>
      <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
      <button
        className="grid h-7 w-7 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        onClick={() => cartActions.setQty(item.id, item.qty + 1)}
        aria-label="Aumentar"
      >
        +
      </button>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <GlassCard className="px-10 py-14" maxDeg={5}>
        <p className="depth-2 mb-4 text-7xl">🛒</p>
        <h1 className="mb-2 text-2xl font-bold tracking-tight">Seu carrinho está no vácuo</h1>
        <p className="mb-7 text-sm text-white/55">
          Nada por aqui ainda. Explore o catálogo e traga algo de volta.
        </p>
        <a href="#/" className="btn-primary">Explorar produtos</a>
      </GlassCard>
    </div>
  );
}

// MFE de carrinho — dono da revisão do pedido; o pagamento é do MFE checkout.
export default function CartMfe() {
  const cart = useStore(cartStore);

  // Plugins podem alterar os totais (cupons, cashback…) — quando o fizerem,
  // emitem 'plugins:invalidate' e o carrinho recalcula, sem conhecer o plugin.
  const [, forceRecalc] = useState(0);
  useEffect(() => bus.on('plugins:invalidate', () => forceRecalc((n) => n + 1)), []);

  const rows = cart.items
    .map((item) => ({ item, product: getProduct(item.id) }))
    .filter((r) => r.product);

  if (rows.length === 0) return <EmptyCart />;

  const subtotal = rows.reduce((sum, r) => sum + r.product.price * r.item.qty, 0);
  const discounts = collectValues('cart:discounts', { subtotal, items: rows });
  const discountTotal = discounts.reduce((sum, d) => sum + d.amount, 0);
  const shipping = subtotal + discountTotal >= FREE_SHIPPING_FROM ? 0 : 29.9;
  const total = Math.max(0, subtotal + discountTotal + shipping);

  return (
    <div>
      <h1 className="mb-8 text-3xl font-black tracking-tight">
        Carrinho
        <span className="ml-3 align-middle text-sm font-medium text-white/40">
          {rows.length} {rows.length === 1 ? 'item' : 'itens'}
        </span>
      </h1>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {rows.map(({ item, product }) => (
            <GlassCard key={item.id} className="flex items-center gap-4 p-4" maxDeg={3}>
              <div
                className="w-24 shrink-0 cursor-pointer sm:w-28"
                onClick={() => (location.hash = `/produto/${product.id}`)}
              >
                <ProductArt product={product} size="sm" depth="depth-1" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold">{product.name}</h3>
                  <PluginSlot slot="product-card:badge" context={{ product }} />
                </div>
                <p className="mt-0.5 truncate text-xs text-white/45">{product.tagline}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QtyControl item={item} />
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-bold">
                      {formatBRL(product.price * item.qty)}
                    </p>
                    <button
                      className="text-xs text-white/35 transition hover:text-red-300"
                      onClick={() => cartActions.remove(item.id)}
                    >
                      ✕ remover
                    </button>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        <GlassCard className="sticky top-28 p-6" maxDeg={4}>
          <h2 className="mb-5 text-lg font-bold tracking-tight">Resumo do pedido</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-white/65">
              <span>Subtotal</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            {discounts.map((d, i) => (
              <div key={i} className="flex justify-between" style={{ color: 'var(--accent)' }}>
                <span>{d.label}</span>
                <span>{formatBRL(d.amount)}</span>
              </div>
            ))}
            <div className="flex justify-between text-white/65">
              <span>Frete</span>
              <span>{shipping === 0 ? <b className="text-emerald-300">Grátis 🛸</b> : formatBRL(shipping)}</span>
            </div>
            {shipping > 0 && (
              <p className="rounded-xl bg-white/5 px-3 py-2 text-xs text-white/45">
                Faltam {formatBRL(FREE_SHIPPING_FROM - subtotal - discountTotal)} para frete grátis
              </p>
            )}
          </div>

          {/* ponto de extensão: plugins adicionam cupom, cashback etc. */}
          <div className="mt-5">
            <PluginSlot slot="cart:extras" context={{ subtotal }} />
          </div>

          <div className="divider-glass my-5" />

          <div className="mb-6 flex items-end justify-between">
            <span className="text-sm text-white/60">Total</span>
            <span className="text-3xl font-black tracking-tight">{formatBRL(total)}</span>
          </div>

          <button
            className="btn-primary w-full !py-3.5"
            onClick={() => (location.hash = '/checkout')}
          >
            Ir para pagamento →
          </button>
          <p className="mt-3 text-center text-[11px] text-white/35">
            🔒 PIX com 5% OFF · 10× sem juros · 30 dias para troca
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
