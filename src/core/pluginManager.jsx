import React from 'react';
import { bus } from './eventBus.js';
import { createStore } from './store.js';

// ---------------------------------------------------------------------------
// Arquitetura de plugins.
//
// Um plugin é um objeto { name, version, description, setup(api) }.
// No setup ele recebe uma API controlada do host e pode:
//   • api.contribute(slot, render)      — injetar UI em pontos de extensão
//     (<PluginSlot slot="..."/> espalhados pelo shell e pelos MFEs)
//   • api.contributeValue(point, fn)    — contribuir DADOS (ex.: descontos
//     no carrinho), coletados pelo host via collectValues()
//   • api.createStore / api.bus         — estado próprio + eventos globais
//   • api.setAccent(hue)                — ajustar o tema da cena espacial
//
// Host e plugins não se importam mutuamente: o acoplamento é só pelo
// contrato de slots + eventos.
// ---------------------------------------------------------------------------

const installed = [];
const uiSlots = new Map(); // slot -> [{ plugin, render, order }]
const valuePoints = new Map(); // point -> [{ plugin, fn }]

function pluginApi(plugin) {
  return {
    bus,
    createStore,
    contribute(slot, render, order = 0) {
      if (!uiSlots.has(slot)) uiSlots.set(slot, []);
      uiSlots.get(slot).push({ plugin: plugin.name, render, order });
      uiSlots.get(slot).sort((a, b) => a.order - b.order);
    },
    contributeValue(point, fn) {
      if (!valuePoints.has(point)) valuePoints.set(point, []);
      valuePoints.get(point).push({ plugin: plugin.name, fn });
    },
    setAccent(hue) {
      document.documentElement.style.setProperty('--accent-h', String(hue));
      bus.emit('theme:accent', { hue });
    },
  };
}

export function installPlugin(plugin) {
  try {
    plugin.setup(pluginApi(plugin));
    installed.push(plugin);
  } catch (err) {
    console.error(`[plugins] falha ao instalar "${plugin.name}":`, err);
  }
}

export function listPlugins() {
  return [...installed];
}

// Coleta contribuições de dados dos plugins (ex.: 'cart:discounts')
export function collectValues(point, context) {
  const contributions = valuePoints.get(point) ?? [];
  return contributions.flatMap(({ plugin, fn }) => {
    try {
      return fn(context) ?? [];
    } catch (err) {
      console.error(`[plugins] valor de "${plugin}" em "${point}" falhou:`, err);
      return [];
    }
  });
}

// Ponto de extensão de UI — o host renderiza aqui o que os plugins contribuíram
export function PluginSlot({ slot, context = {} }) {
  const entries = uiSlots.get(slot) ?? [];
  if (entries.length === 0) return null;
  return (
    <>
      {entries.map(({ plugin, render }, i) => (
        <React.Fragment key={`${plugin}-${i}`}>{render(context)}</React.Fragment>
      ))}
    </>
  );
}
