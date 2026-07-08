import { registerMicrofrontend } from '../core/mfeRegistry.js';

// Manifesto dos micro-frontends.
// Cada entrada aponta para um import() dinâmico — o bundler gera um chunk
// independente por MFE e o shell só baixa o código quando a rota é visitada.
// Para evoluir para federação real (multi-repo/multi-deploy), basta trocar
// o loader por um import de módulo remoto mantendo o mesmo contrato.

registerMicrofrontend({
  name: 'catalog',
  version: '1.2.0',
  routes: ['/', '/categoria/:cat'],
  loader: () => import('./catalog/index.jsx'),
});

registerMicrofrontend({
  name: 'product',
  version: '1.1.0',
  routes: ['/produto/:id'],
  loader: () => import('./product/index.jsx'),
});

registerMicrofrontend({
  name: 'cart',
  version: '1.0.3',
  routes: ['/carrinho'],
  loader: () => import('./cart/index.jsx'),
});

registerMicrofrontend({
  name: 'checkout',
  version: '1.0.0',
  routes: ['/checkout'],
  loader: () => import('./checkout/index.jsx'),
});
