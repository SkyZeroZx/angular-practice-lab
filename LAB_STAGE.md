# Lab 01 - Componentes, plantillas y signals

Primer corte ejecutable. Gear Shop muestra un catálogo con búsqueda, filtro por categoría y un carrito, todo en memoria. Todavía no hay HTTP, rutas ni servicios.

## Material

- [Inicio local](README.md).
- [Teoría y ejemplos](LAB_THEORY.md).

## Teoría

- [Angular para alguien de backend](LAB_THEORY.md#angular-para-alguien-de-backend): qué corre en el navegador y qué queda en el servidor.
- [CLI y anatomía del proyecto](LAB_THEORY.md#cli-y-anatomía-del-proyecto): `ng serve`, `ng generate`, `main.ts`, `app.config.ts` y `app.ts`.
- [Estructura de carpetas](LAB_THEORY.md#estructura-de-carpetas): `core`, `layout`, `pages` y `shared`, y los alias `@core` y `@shared`.
- [Componentes](LAB_THEORY.md#componentes): `@Component`, selector, plantilla, estilos e `imports`.
- [Plantillas](LAB_THEORY.md#plantillas): interpolación, bindings, eventos, `@if`, `@for`, `@switch` y `@let`.
- [Signals](LAB_THEORY.md#signals): `signal`, `set`, `update`, `computed` y cómo Angular decide qué repintar.
- [Inputs, outputs y model](LAB_THEORY.md#inputs-outputs-y-model): cómo se pasan datos y eventos entre padre e hijo.
- [Directivas](LAB_THEORY.md#directivas): comportamiento reutilizable con `host`.
- [Pipes](LAB_THEORY.md#pipes): `currency`, `date`, `titlecase` y `json`.

## Estructura

- `app.ts`: dueño del carrito, con `signal` y `computed`.
- `layout/header/`: header con el contador del carrito como input.
- `pages/catalog/catalog.ts`: búsqueda, filtro por categoría y grilla.
- `pages/catalog/components/product-card/`: card con `input.required`, `output`, `@switch` y pipes.
- `pages/catalog/components/search-box/`: buscador con `model()`.
- `shared/components/cart-summary/`: líneas del carrito y total derivado.
- `shared/directives/category-accent/`: directiva que pone el color de cada categoría.
- `core/interface/`: los tipos `Product` y `CartLine`, reexportados desde `index.ts`.
- `core/constant/products.constant.ts`: productos de ejemplo.

## Recorrido

Se parte de `main` con `npm ci` y `npm start`. Cada bloque termina en algo visible en `http://localhost:4200`. Si alguien se pierde, `git switch lab/01-fundamentos` trae el resultado.

Los estilos no son parte del lab. Después de generar un componente, su CSS se trae desde esta rama:

```bash
git restore --source lab/01-fundamentos -- src/app/pages/catalog/catalog.css
```

### 1. Angular para alguien de backend (10 min)

1. Abrir la app y mostrar en la pestaña Network que el servidor solo entrega `index.html`, JavaScript y CSS.
2. Recorrer la tabla de equivalencias de la teoría.

### 2. CLI y anatomía del proyecto (10 min)

1. Cambiar el título en `app.html` y ver que la página se actualiza al guardar.
2. Recorrer `main.ts`, `app.config.ts`, `app.ts` y `angular.json`.
3. Abrir `src/app/core` y explicar qué va en `core`, `layout`, `pages` y `shared`. Mostrar los alias `@core` y `@shared` en `tsconfig.json`.
4. Contar que el CLI no genera `.spec.ts` en este repo porque el testing queda fuera.

Checkpoint: la página de bienvenida de `ng new` cambia al guardar.

### 3. Componentes (15 min)

1. `npx ng g c layout/header` y `npx ng g c pages/catalog`.
2. Reemplazar `app.html` por `<app-header />` y `<app-catalog />`. En `App`, importar `Header` y `Catalog`, y quitar `RouterOutlet`, que vuelve en el Lab 2.
3. Poner la marca de Gear Shop en `header.html` y el hero en `catalog.html`. Traer `header.css`, `app.css` y `catalog.css`.

Checkpoint: header de Gear Shop y el título "Desk gear for developers".

### 4. Plantillas (20 min)

1. En `Catalog`, importar `PRODUCTS` desde `@core/constant/products.constant` y agregar `protected readonly products = PRODUCTS;`.
2. En `catalog.html`, pintar una card por producto con `@for` y `track product.id`. Mostrar nombre, categoría y precio con interpolación.
3. Agregar el botón Add con `[disabled]="product.stock === 0"` y un `(click)` que por ahora hace `console.log`.
4. Mostrar el estado del stock con `@if`, `@else if` y `@else`. Guardar una expresión repetida con `@let`.
5. Agregar `@empty` y probarlo con un arreglo vacío.

Checkpoint: 8 cards, y el micrófono sin stock con el botón deshabilitado.

### 5. Signals (20 min)

1. Cambiar `products` a `signal(PRODUCTS)` y leerlo como `products()` en la plantilla.
2. Agregar `query` y `category` como signals, y `visibleProducts` como `computed`.
3. Agregar los pills de categoría con `(click)="category.set(item)"` y `[attr.aria-pressed]`.
4. Agregar un input de búsqueda temporal con `(input)` que actualiza `query`.
5. Mostrar el contador `{{ visibleProducts().length }} of {{ products().length }} products`.

Checkpoint: la grilla se filtra al escribir y al cambiar de categoría.

### 6. Comunicación entre componentes (25 min)

1. `npx ng g c pages/catalog/components/product-card`. Mover ahí el markup de la card con `product = input.required<Product>()` y `added = output<Product>()`. Pasar el estado del stock a un `computed` y mostrarlo con `@switch`.
2. `npx ng g c pages/catalog/components/search-box` con `query = model('')`. Usarlo como `<app-search-box [(query)]="query" />`.
3. `npx ng g interface core/interface/cart --type=types` para `CartLine`, y agregarla a `core/interface/index.ts`. Después `npx ng g c shared/components/cart-summary` con `lines = input.required<CartLine[]>()`, `removed = output<number>()` y el total como `computed`.
4. En `App`, crear el signal `cart`, el `computed` `cartCount` y los métodos `addToCart` y `removeFromCart`. `Catalog` reemite `added` hacia `App`, y `Header` recibe `cartCount = input.required<number>()`.
5. Traer el CSS de los tres componentes.

Checkpoint: Add suma al carrito, el contador del header cambia y la X quita la línea.

### 7. Directivas (10 min)

1. `npx ng g d shared/directives/category-accent --flat=false`. El flag crea la carpeta, igual que con los componentes.
2. Agregar el input con `alias: 'appCategoryAccent'`, el `computed` con el color y `host: { '[style.--accent]': 'accent()' }`.
3. Aplicarla en la card y en la miniatura de cada línea del carrito. Por eso vive en `shared`.

Checkpoint: cada categoría tiene su color en la card, el pill y el carrito.

### 8. Pipes y cierre (10 min)

1. Formatear precio con `currency`, fecha con `date: 'MMM y'` y categoría con `titlecase`.
2. Agregar `<pre>{{ cart() | json }}</pre>` en `app.html` para ver el estado y luego quitarlo.
3. `npm run build` y revisar `dist/angular-practice-lab/browser`.

Checkpoint: precios como `$129.00` y fechas como `Mar 2026`.

## Ampliación oficial

- https://angular.dev/essentials/components
- https://angular.dev/essentials/templates
- https://angular.dev/essentials/signals
- https://angular.dev/tutorials/learn-angular
- https://angular.dev/guide/templates/control-flow
- https://angular.dev/guide/templates/variables
- https://angular.dev/guide/components/inputs
- https://angular.dev/guide/components/outputs
- https://angular.dev/guide/directives/attribute-directives
- https://angular.dev/guide/templates/pipes
- https://angular.dev/tools/cli
- https://angular.dev/style-guide

## Validación

```bash
npm run build
npm test
```
