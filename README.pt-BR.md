# Food Truck / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de food truck em Angular 19 + Tailwind: cardápio digital (alvo de QR), pedido rápido com carrinho, acompanhamento por senha, "onde estamos" (agenda/locais), e operação (fila de pedidos, cardápio, localização) com dashboard. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Cardápio digital por QR + pedido rápido
- Acompanhamento de pedido por senha
- "Onde estamos": agenda e locais do truck
- Fila de pedidos + dashboard
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Cardápio: QR e pedido rápido
- Pedido: Senha e status
- Onde estamos: Agenda do truck
- Fila: Pedidos por status

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `dono@foodtruck.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, foodtruck, layout, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/foodtruck-react
- Vue 3: https://github.com/danilo62x/foodtruck-vue3
- Laravel 11: https://github.com/danilo62x/foodtruck-laravel
- HTML estático: https://github.com/danilo62x/foodtruck-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
