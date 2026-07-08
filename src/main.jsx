import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

// 1. Micro-frontends se registram no registry (chunks carregados sob demanda)
import './mfe/manifest.js';
// 2. Plugins são instalados e contribuem para os slots de extensão
import './plugins/manifest.js';
// 3. O shell orquestra tudo
import App from './shell/App.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
