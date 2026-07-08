// Barramento de eventos global — canal de comunicação desacoplado entre
// shell, micro-frontends e plugins. Ninguém importa ninguém: só eventos.
const listeners = new Map();

export const bus = {
  on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => bus.off(event, handler);
  },

  off(event, handler) {
    listeners.get(event)?.delete(handler);
  },

  emit(event, payload) {
    listeners.get(event)?.forEach((handler) => {
      try {
        handler(payload);
      } catch (err) {
        console.error(`[bus] handler de "${event}" falhou:`, err);
      }
    });
  },
};
