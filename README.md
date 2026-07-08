# 🛸 Nebula Store

E-commerce de periféricos gamer e acessórios de celular com interface de
**computação espacial** — React + Tailwind, glassmorphism, tilt 3D e fundo
com gradiente dinâmico.

## Como rodar

```bash
npm install   # baixa as dependências (recria a pasta node_modules)
npm run dev   # abre em http://localhost:5173
```

> A pasta `node_modules` não fica no repositório de propósito: o
> `npm install` a reconstrói a partir do `package.json` e do
> `package-lock.json`.

## Arquitetura

- **Micro-frontends** (`src/mfe/`): catálogo, produto, carrinho e checkout.
  Cada um se registra em `src/mfe/manifest.js` com rota própria e é carregado
  sob demanda como um chunk independente.
- **Plugins** (`src/plugins/`): wishlist, promoções/cupons e tema de ambiente.
  Contribuem UI via `<PluginSlot>` e dados via `contributeValue`, sem alterar
  o código do host — para criar um novo, basta exportar
  `{ name, version, setup(api) }` e adicioná-lo ao `src/plugins/manifest.js`.
- **Shell** (`src/shell/`): orquestra rotas, navbar, fundo dinâmico e as
  camadas de ícones flutuantes.
- **Núcleo** (`src/core/`): event bus, stores observáveis, registry de MFEs
  e o gerenciador de plugins.

## Pagamento

O MFE de checkout simula PIX (QR code + copia e cola, 5% OFF), cartão
(preview 3D de vidro que se preenche ao digitar, até 10×) e boleto.
