// Registry de micro-frontends.
// Cada MFE se registra com nome, versão, rotas e um loader dinâmico —
// o Vite/Rollup gera um chunk separado por loader, então cada MFE é um
// bundle independente carregado sob demanda pelo shell.
const microfrontends = [];

export function registerMicrofrontend({ name, version = '1.0.0', routes, loader }) {
  microfrontends.push({ name, version, routes, loader });
}

export function listMicrofrontends() {
  return [...microfrontends];
}

// Casa um path tipo "/produto/42" com padrões tipo "/produto/:id"
function matchPattern(pattern, path) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

export function resolveRoute(path) {
  for (const mfe of microfrontends) {
    for (const pattern of mfe.routes) {
      const params = matchPattern(pattern, path);
      if (params) return { mfe, params };
    }
  }
  return null;
}
