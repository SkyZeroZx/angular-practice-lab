# Angular Practice Lab

Dos labs de 2 horas para aprender Angular desde cero, pensados para developers backend. El nivel va de básico a intermedio, sin temas avanzados. La app se llama Gear Shop, un catálogo con carrito y login hecho con Angular 22.3.

Cada rama `lab/*` es un snapshot incremental y ejecutable. El Lab 1 parte de `main` y el Lab 2 parte de `lab/01-fundamentos`.

## Ramas

| Rama                 | Lab              | Incremento                                                                 |
| -------------------- | ---------------- | -------------------------------------------------------------------------- |
| `main`               | Punto de partida | App de `ng new`, estilos del lab, datos de ejemplo y API NestJS            |
| `lab/01-fundamentos` | Lab 1            | Componentes, plantillas, signals, inputs, outputs, directivas y pipes      |
| `lab/02-aplicacion`  | Lab 2            | Servicios, rutas, HTTP, formularios reactivos, login, interceptor y guards |

Cada rama `lab/*` trae su `LAB_STAGE.md` con el temario y el recorrido de la sesión, y su `LAB_THEORY.md` con la teoría y un ejemplo mínimo por tema.

## Requisitos

- Node 22.22.3 o superior. Es la versión mínima que pide angular.dev para Angular 22.
- Git.
- VS Code con la extensión Angular Language Service. El repo la recomienda en `.vscode/extensions.json`.

## Ejecución local

```bash
npm ci
npm start
```

La app queda en `http://localhost:4200`. `npm ci` instala también la API, porque `api/` es un workspace de npm.

## API local

El Lab 2 consume una API hecha con NestJS 12. Se levanta en otra terminal:

```bash
npm run api
```

La API queda en `http://localhost:4300` y se recompila al guardar. Productos, cuentas, sesiones y órdenes viven en memoria, así que todo vuelve a su estado inicial cada vez que arranca.

- `POST /api/auth/login`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/orders`, con token
- `GET /api/orders/:id`, con token

Hay dos cuentas de prueba, `ada@example.com` y `grace@example.com`, las dos con la contraseña `angular22`. El login devuelve un token que viaja en la cabecera `Authorization: Bearer <token>`. Cada cuenta solo ve sus propias órdenes.

El código sigue la forma de un proyecto de `nest new`. En `api/src` hay un módulo por recurso (`auth`, `products` y `orders`), cada uno con su controller, su service, sus DTOs y sus entidades.

## Estructura de la app

La app usa la estructura clásica de `core`, `layout`, `pages` y `shared`. Los nombres de archivo son los que genera el CLI de Angular 22, sin sufijos como `.component` o `.service`.

```text
src/app/
├─ core/
│  ├─ constant/       datos de ejemplo del Lab 1
│  ├─ guards/         authGuard y cartNotEmptyGuard
│  ├─ interceptors/   authInterceptor
│  ├─ interface/      tipos de la app en *.types.ts, reexportados desde index.ts
│  └─ services/       un servicio por dominio, como cart/ o auth/
├─ layout/            el header
├─ pages/             una carpeta por pantalla, con sus componentes en components/
└─ shared/
   ├─ components/     componentes que usan varias pantallas, como cart-summary
   └─ directives/     directivas como category-accent
```

Los imports a `core` y `shared` usan los alias `@core/*` y `@shared/*` de `tsconfig.json`. `main` solo trae `core/interface` y `core/constant`. El resto de carpetas aparece durante los labs.

## Moverse entre ramas

```bash
git switch lab/01-fundamentos
```

Si tienes cambios sin commitear, usa `git stash` antes de cambiar de rama.

## Diseño

Los estilos de `src/styles.css` salen de angular.dev, de `adev/shared-docs/styles` en angular/angular. Usan sus tokens de color en OKLCH, sus gradientes, Inter e Inter Tight, y sus botones, cards y pills. El modo claro y el oscuro se resuelven con `light-dark()`.

## Skills de Angular

Las skills oficiales `angular-developer` y `angular-new-app` están en `.agents/skills` y `.claude/skills`. Se instalaron con `npx skills add angular/skills`. `.mcp.json` registra el servidor MCP del Angular CLI.

## Validación

```bash
npm run build
npm test
npm run build -w gear-shop-api
```

El testing queda fuera de estos labs. Por eso el CLI no genera archivos `.spec.ts` (`skipTests` en `angular.json`) y `src/app/app.spec.ts` queda como ejemplo de Vitest.
