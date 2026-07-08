import React, { useMemo, useState } from 'react';
import GlassCard from '../../ui/GlassCard.jsx';
import { collectValues } from '../../core/pluginManager.jsx';
import { getProduct } from '../../data/products.js';
import { cartStore, cartActions, useStore, formatBRL } from '../../core/store.js';

const FREE_SHIPPING_FROM = 299;
const PIX_DISCOUNT = 0.05;

const METHODS = [
  { id: 'pix', icon: '⚡', label: 'PIX', desc: 'Aprovação imediata · 5% OFF' },
  { id: 'card', icon: '💳', label: 'Cartão', desc: 'Em até 10× sem juros' },
  { id: 'boleto', icon: '🧾', label: 'Boleto', desc: 'Compensa em 1–2 dias úteis' },
];

// ---------------------------------------------------------------------------
// PIX — QR code decorativo (padrão determinístico) + copia e cola
// ---------------------------------------------------------------------------
function FakeQr({ seed = 7 }) {
  const cells = useMemo(() => {
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const grid = [];
    for (let y = 0; y < 21; y++)
      for (let x = 0; x < 21; x++) {
        const finder =
          (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        if (finder) {
          const lx = x > 13 ? x - 14 : x;
          const ly = y > 13 ? y - 14 : y;
          const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6;
          const core = lx > 1 && lx < 5 && ly > 1 && ly < 5;
          if (ring || core) grid.push([x, y]);
        } else if (rnd() > 0.52) {
          grid.push([x, y]);
        }
      }
    return grid;
  }, [seed]);

  return (
    <svg viewBox="0 0 21 21" className="h-44 w-44 rounded-xl bg-white p-2">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0a0a1a" />
      ))}
    </svg>
  );
}

function PixPanel({ total }) {
  const [copied, setCopied] = useState(false);
  const code = `00020126580014br.gov.bcb.pix0136nebula-store-${total.toFixed(0)}5204000053039865802BR5911NebulaStore`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard bloqueado — sem feedback */
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 py-2 text-center">
      <div className="rounded-2xl p-1" style={{ boxShadow: '0 0 40px -8px var(--accent-glow)' }}>
        <FakeQr />
      </div>
      <div>
        <p className="text-sm font-semibold">Escaneie com o app do seu banco</p>
        <p className="mt-1 text-xs text-white/50">
          O QR Code expira em 30 minutos · desconto de 5% já aplicado
        </p>
      </div>
      <div className="flex w-full max-w-sm items-center gap-2">
        <code className="input-glass min-w-0 flex-1 truncate text-left text-[11px] text-white/55">
          {code}
        </code>
        <button className="btn-ghost shrink-0 !px-4 !text-xs" onClick={copy}>
          {copied ? '✓ Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cartão — formulário + preview 3D de vidro que atualiza ao digitar
// ---------------------------------------------------------------------------
const onlyDigits = (v) => v.replace(/\D/g, '');
const formatCardNumber = (v) => onlyDigits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (v) => {
  const d = onlyDigits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function CardPreview({ card }) {
  return (
    <GlassCard className="mx-auto w-full max-w-sm p-6" maxDeg={12}>
      <div className="depth-1">
        <div className="mb-8 flex items-start justify-between">
          <span
            className="grid h-9 w-12 place-items-center rounded-md text-lg"
            style={{
              background:
                'linear-gradient(135deg, hsl(45 90% 60% / .9), hsl(35 85% 45% / .9))',
            }}
          >
            ▦
          </span>
          <span className="text-sm font-bold italic tracking-wider text-white/70">
            nebula<span style={{ color: 'var(--accent)' }}>pay</span>
          </span>
        </div>
        <p className="mb-6 font-mono text-xl tracking-[0.12em] text-white/90">
          {card.number || '•••• •••• •••• ••••'}
        </p>
        <div className="flex items-end justify-between gap-4 text-xs">
          <div className="min-w-0">
            <p className="mb-0.5 text-[10px] uppercase tracking-wider text-white/40">Titular</p>
            <p className="truncate font-semibold uppercase tracking-wide text-white/85">
              {card.name || 'SEU NOME'}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="mb-0.5 text-[10px] uppercase tracking-wider text-white/40">Validade</p>
            <p className="font-semibold text-white/85">{card.expiry || 'MM/AA'}</p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function CardPanel({ card, setCard, installments, setInstallments, total }) {
  const field = (key, formatter = (v) => v) => (e) =>
    setCard((c) => ({ ...c, [key]: formatter(e.target.value) }));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="order-2 space-y-3.5 md:order-1">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/55">Número do cartão</label>
          <input
            className="input-glass w-full font-mono"
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            value={card.number}
            onChange={field('number', formatCardNumber)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/55">Nome do titular</label>
          <input
            className="input-glass w-full"
            placeholder="Como impresso no cartão"
            value={card.name}
            onChange={field('name', (v) => v.slice(0, 26))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/55">Validade</label>
            <input
              className="input-glass w-full font-mono"
              placeholder="MM/AA"
              inputMode="numeric"
              value={card.expiry}
              onChange={field('expiry', formatExpiry)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/55">CVV</label>
            <input
              className="input-glass w-full font-mono"
              placeholder="123"
              inputMode="numeric"
              value={card.cvv}
              onChange={field('cvv', (v) => onlyDigits(v).slice(0, 4))}
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/55">Parcelamento</label>
          <select
            className="input-glass w-full appearance-none"
            value={installments}
            onChange={(e) => setInstallments(Number(e.target.value))}
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n} className="bg-[#0a0a1e]">
                {n}× de {formatBRL(total / n)} sem juros
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="order-1 md:order-2">
        <CardPreview card={card} />
        <p className="mt-3 text-center text-[11px] text-white/35">
          O cartão reage ao cursor — experimente ✨
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Boleto
// ---------------------------------------------------------------------------
function BoletoPanel() {
  const bars = useMemo(() => {
    let s = 13;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: 46 }, () => ({ w: rnd() > 0.5 ? 3 : 1.5, gap: rnd() > 0.6 ? 3 : 1.5 }));
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 py-2 text-center">
      <div className="w-full max-w-md rounded-xl bg-white px-6 py-5">
        <svg viewBox="0 0 120 28" className="h-14 w-full">
          {(() => {
            let x = 0;
            return bars.map((b, i) => {
              const rect = <rect key={i} x={x} y="0" width={b.w} height="28" fill="#0a0a1a" />;
              x += b.w + b.gap;
              return rect;
            });
          })()}
        </svg>
        <p className="mt-2 font-mono text-[11px] tracking-wider text-neutral-800">
          23793.38128 60007.827136 95000.063305 9 95240000047990
        </p>
      </div>
      <div>
        <p className="text-sm font-semibold">Boleto gerado após confirmar o pedido</p>
        <p className="mt-1 text-xs text-white/50">
          Vencimento em 3 dias úteis · o pedido é enviado após a compensação
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sucesso
// ---------------------------------------------------------------------------
function OrderSuccess({ method, total }) {
  const orderId = useMemo(() => `NB-${Math.floor(100000 + Math.random() * 899999)}`, []);
  const note = {
    pix: 'Pagamento PIX confirmado na hora.',
    card: 'Pagamento no cartão aprovado.',
    boleto: 'Boleto enviado para seu e-mail — o pedido segue após a compensação.',
  }[method];

  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <GlassCard className="px-10 py-14" maxDeg={5}>
        <p className="depth-2 mb-4 text-7xl">🚀</p>
        <h1 className="mb-2 text-2xl font-bold tracking-tight">Pedido lançado em órbita!</h1>
        <p className="mb-1 text-sm text-white/55">{note}</p>
        <p className="mb-6 text-sm text-white/55">
          Pedido <b className="text-white/85">{orderId}</b> · {formatBRL(total)}
        </p>
        <a href="#/" className="btn-primary">Continuar comprando</a>
      </GlassCard>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MFE de checkout — dono da etapa de pagamento
// ---------------------------------------------------------------------------
export default function CheckoutMfe() {
  const cart = useStore(cartStore);
  const [method, setMethod] = useState('pix');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [installments, setInstallments] = useState(1);
  const [paid, setPaid] = useState(null); // { method, total }
  const [paying, setPaying] = useState(false);

  if (paid) return <OrderSuccess method={paid.method} total={paid.total} />;

  const rows = cart.items
    .map((item) => ({ item, product: getProduct(item.id) }))
    .filter((r) => r.product);

  if (rows.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <GlassCard className="px-10 py-14" maxDeg={5}>
          <p className="depth-2 mb-4 text-7xl">🛸</p>
          <h1 className="mb-2 text-2xl font-bold tracking-tight">Nada para pagar ainda</h1>
          <p className="mb-7 text-sm text-white/55">Seu carrinho está vazio.</p>
          <a href="#/" className="btn-primary">Explorar produtos</a>
        </GlassCard>
      </div>
    );
  }

  const subtotal = rows.reduce((sum, r) => sum + r.product.price * r.item.qty, 0);
  const discounts = collectValues('cart:discounts', { subtotal, items: rows });
  const discountTotal = discounts.reduce((sum, d) => sum + d.amount, 0);
  const shipping = subtotal + discountTotal >= FREE_SHIPPING_FROM ? 0 : 29.9;
  const baseTotal = Math.max(0, subtotal + discountTotal + shipping);
  const pixOff = method === 'pix' ? -(baseTotal * PIX_DISCOUNT) : 0;
  const total = baseTotal + pixOff;

  const cardValid =
    onlyDigits(card.number).length === 16 &&
    card.name.trim().length >= 3 &&
    card.expiry.length === 5 &&
    card.cvv.length >= 3;
  const canPay = method !== 'card' || cardValid;

  const pay = () => {
    if (!canPay || paying) return;
    setPaying(true);
    // simula o processamento no gateway
    setTimeout(() => {
      cartActions.clear();
      setPaid({ method, total });
      setPaying(false);
    }, 1400);
  };

  const payLabel = {
    pix: `Pagar ${formatBRL(total)} no PIX`,
    card: `Pagar ${installments}× de ${formatBRL(total / installments)}`,
    boleto: 'Gerar boleto',
  }[method];

  return (
    <div>
      <a
        href="#/carrinho"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        ← Voltar ao carrinho
      </a>

      <h1 className="mb-8 text-3xl font-black tracking-tight">Pagamento</h1>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* seleção do método */}
          <div className="grid gap-3 sm:grid-cols-3">
            {METHODS.map((m) => {
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`glass p-4 text-left transition-all ${
                    active ? 'shadow-[0_0_36px_-10px_var(--accent-glow)]' : 'opacity-65 hover:opacity-90'
                  }`}
                  style={active ? { background: 'var(--accent-soft)' } : undefined}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-2xl">{m.icon}</span>
                    <span
                      className={`grid h-4.5 w-4.5 place-items-center rounded-full border text-[9px] ${
                        active ? 'border-transparent text-white' : 'border-white/25 text-transparent'
                      }`}
                      style={active ? { background: 'var(--accent)' } : undefined}
                    >
                      ✓
                    </span>
                  </div>
                  <p className="text-sm font-bold">{m.label}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-white/50">{m.desc}</p>
                </button>
              );
            })}
          </div>

          {/* painel do método selecionado */}
          <GlassCard className="p-6" maxDeg={2}>
            {method === 'pix' && <PixPanel total={total} />}
            {method === 'card' && (
              <CardPanel
                card={card}
                setCard={setCard}
                installments={installments}
                setInstallments={setInstallments}
                total={total}
              />
            )}
            {method === 'boleto' && <BoletoPanel />}
          </GlassCard>
        </div>

        {/* resumo */}
        <GlassCard className="sticky top-28 p-6" maxDeg={4}>
          <h2 className="mb-5 text-lg font-bold tracking-tight">Resumo</h2>

          <div className="mb-4 space-y-2.5">
            {rows.map(({ item, product }) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg"
                  style={{ background: `hsl(${product.hue} 90% 60% / .18)` }}
                >
                  {product.emoji}
                </span>
                <span className="min-w-0 flex-1 truncate text-white/70">{product.name}</span>
                <span className="shrink-0 text-xs text-white/40">{item.qty}×</span>
                <span className="shrink-0 font-semibold">
                  {formatBRL(product.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="divider-glass my-4" />

          <div className="space-y-2.5 text-sm">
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
            {pixOff < 0 && (
              <div className="flex justify-between text-emerald-300">
                <span>Desconto PIX (5%)</span>
                <span>{formatBRL(pixOff)}</span>
              </div>
            )}
          </div>

          <div className="divider-glass my-5" />

          <div className="mb-6 flex items-end justify-between">
            <span className="text-sm text-white/60">Total</span>
            <span className="text-3xl font-black tracking-tight">{formatBRL(total)}</span>
          </div>

          <button
            className={`btn-primary w-full !py-3.5 ${!canPay || paying ? 'pointer-events-none opacity-50' : ''}`}
            onClick={pay}
          >
            {paying ? 'Processando…' : payLabel}
          </button>
          {method === 'card' && !cardValid && (
            <p className="mt-2 text-center text-[11px] text-white/40">
              Preencha os dados do cartão para continuar
            </p>
          )}
          <p className="mt-3 text-center text-[11px] text-white/35">
            🔒 Ambiente seguro · seus dados não são armazenados
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
