import React, { Suspense, lazy, useEffect, useState } from 'react';
import { resolveRoute } from '../core/mfeRegistry.js';
import GradientBackground from './GradientBackground.jsx';
import Navbar from './Navbar.jsx';

function useHashRoute() {
  const getPath = () => location.hash.slice(1) || '/';
  const [path, setPath] = useState(getPath);
  useEffect(() => {
    const onChange = () => {
      setPath(getPath());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return path;
}

// Cache de React.lazy por MFE — cada loader vira um chunk isolado,
// baixado apenas quando a rota daquele micro-frontend é visitada.
const lazyCache = new Map();
function getLazyComponent(mfe) {
  if (!lazyCache.has(mfe.name)) lazyCache.set(mfe.name, lazy(mfe.loader));
  return lazyCache.get(mfe.name);
}

function MfeLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="glass flex items-center gap-3 rounded-full px-6 py-3 text-sm text-white/70">
        <span
          className="h-2.5 w-2.5 animate-ping rounded-full"
          style={{ background: 'var(--accent)' }}
        />
        Carregando micro-frontend…
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="mfe-enter mx-auto max-w-lg py-24 text-center">
      <div className="glass px-10 py-14">
        <p className="mb-3 text-6xl">🛸</p>
        <h1 className="mb-2 text-2xl font-bold">Rota perdida no espaço</h1>
        <p className="mb-6 text-sm text-white/60">
          Nenhum micro-frontend registrado atende este endereço.
        </p>
        <a href="#/" className="btn-primary">Voltar à base</a>
      </div>
    </div>
  );
}

export default function App() {
  const path = useHashRoute();
  const resolved = resolveRoute(path);
  const Mfe = resolved ? getLazyComponent(resolved.mfe) : null;

  return (
    <div className="relative min-h-screen">
      <GradientBackground />
      <Navbar currentPath={path} />
      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-32">
        {Mfe ? (
          <Suspense fallback={<MfeLoader />}>
            {/* key força remount + animação de entrada ao trocar de rota */}
            <div key={path} className="mfe-enter">
              <Mfe params={resolved.params} />
            </div>
          </Suspense>
        ) : (
          <NotFound />
        )}
      </main>
    </div>
  );
}
