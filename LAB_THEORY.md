# Lab 01 - Componentes, plantillas y signals - Teoría y ejemplos

Esta sesión presenta la base de Angular para alguien que viene de backend. Al final hay un catálogo con búsqueda, filtros y un carrito, sin HTTP ni rutas. Los ejemplos salen del código de esta rama.

## Navegación

- [Inicio local](README.md).
- [Temario y recorrido](LAB_STAGE.md).

## Teoría Angular

### Angular para alguien de backend

Angular es un framework para aplicaciones que corren en el navegador. El servidor entrega un `index.html` casi vacío, el JavaScript y el CSS. Desde ahí la app pinta la interfaz y, en el Lab 2, le pide los datos en JSON al backend.

Angular trae en un solo paquete lo que en backend suele venir de varias librerías: CLI, router, cliente HTTP, formularios, inyección de dependencias y testing. Todo se escribe en TypeScript.

| Angular                   | Lo más parecido en backend                 |
| ------------------------- | ------------------------------------------ |
| Componente                | Controlador y vista juntos                 |
| Plantilla                 | Una vista de Thymeleaf, Razor o Blade      |
| Servicio con `@Service()` | `@Service` de Spring o provider de NestJS  |
| `inject()`                | El contenedor de inyección del framework   |
| Interceptor               | Middleware o filtro HTTP                   |
| Guard                     | Filtro de seguridad sobre una ruta         |
| `app.config.ts`           | Configuración de arranque de la aplicación |

Servicios, interceptores y guards llegan en el Lab 2.

### CLI y anatomía del proyecto

El CLI crea, sirve, genera y compila el proyecto. En el lab se usan estos comandos:

```bash
npm start                                                  # ng serve en http://localhost:4200
npx ng g c pages/catalog                                   # genera un componente
npx ng g d shared/directives/category-accent --flat=false  # genera una directiva en su carpeta
npm run build                                              # compila a dist/
```

La app arranca en `main.ts`. `bootstrapApplication` recibe el componente raíz y la configuración:

```ts
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

`app.config.ts` junta los providers de toda la app. Ya trae `provideRouter` con una lista vacía de rutas, que se llena en el Lab 2. `app.ts` es el componente raíz y `angular.json` guarda cómo se compila y se sirve el proyecto.

En este repo el CLI no genera archivos `.spec.ts`. Se desactivó en `angular.json` porque el testing queda fuera de los labs.

### Estructura de carpetas

`src/app` usa la estructura clásica de cuatro carpetas:

- `core/`: lo que usa toda la app, con una carpeta por tipo de archivo. En este lab están `core/interface`, con los tipos en archivos `*.types.ts`, y `core/constant`, con los productos de ejemplo. En el Lab 2 se suman `services`, `guards` e `interceptors`.
- `layout/`: el marco de la app. Por ahora es solo el header.
- `pages/`: una carpeta por pantalla. Los componentes que solo usa esa pantalla van en su carpeta `components/`, como `pages/catalog/components/product-card`.
- `shared/`: componentes y directivas que se usan en más de un lugar, en `shared/components` y `shared/directives`.

Al final de este lab queda así:

```text
src/app/
├─ core/
│  ├─ constant/
│  │  └─ products.constant.ts
│  └─ interface/
│     ├─ cart.types.ts
│     ├─ index.ts
│     └─ product.types.ts
├─ layout/
│  └─ header/
├─ pages/
│  └─ catalog/
│     └─ components/
│        ├─ product-card/
│        └─ search-box/
└─ shared/
   ├─ components/
   │  └─ cart-summary/
   └─ directives/
      └─ category-accent/
```

Cada componente vive en su carpeta con su `.ts`, su `.html` y su `.css`. Los nombres son los que genera el CLI de Angular 22, sin sufijos como `.component`. La carpeta va en el nombre que recibe el CLI, por ejemplo `npx ng g c pages/catalog/components/product-card`.

`core/interface/index.ts` reexporta todos los tipos, así se importan desde un solo lugar. `tsconfig.json` define los alias `@core/*` y `@shared/*`, y con ellos los imports no dependen de cuántos `../` hay:

```ts
import { Product } from '@core/interface';
import { CategoryAccent } from '@shared/directives/category-accent/category-accent';
```

Si una pieza de `pages` empieza a usarse en otra pantalla, se mueve a `shared`.

### Componentes

Un componente es una clase con el decorador `@Component`. El decorador dice con qué etiqueta se usa (`selector`), dónde están su plantilla y sus estilos, y qué otros componentes usa (`imports`).

Ejemplo mínimo:

```ts
@Component({
  imports: [CartSummary, Catalog, Header],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
```

Para usar un componente dentro de otro se agrega a `imports` y se escribe su selector en la plantilla, por ejemplo `<app-catalog />`. Los estilos de un componente solo aplican a su propia plantilla. Los estilos globales del lab están en `src/styles.css`.

### Plantillas

La plantilla es HTML con sintaxis de Angular. Las expresiones usan las propiedades y métodos de la clase del componente.

```html
<h3>{{ product().name }}</h3>
<button [disabled]="status === 'out'" (click)="added.emit(product())">Add</button>
```

- `{{ }}` interpola texto.
- `[propiedad]` enlaza una propiedad del DOM. También existen `[class.x]`, `[style.x]` y `[attr.x]`.
- `(evento)` escucha un evento del DOM.

El control de flujo se escribe en la plantilla:

```html
@for (product of visibleProducts(); track product.id) {
<app-product-card [product]="product" />
} @empty {
<p>No products match your filters.</p>
}
```

`track` le dice a Angular cómo identificar cada elemento, así no vuelve a crear el DOM de toda la lista cuando algo cambia. Es obligatorio. `@empty` se muestra cuando la lista está vacía.

```html
@let status = stockStatus(); @switch (status) { @case ('out') {
<span class="pill pill-danger">Out of stock</span>
} @case ('low') {
<span class="pill pill-warning">Only {{ product().stock }} left</span>
} @default {
<span class="pill pill-success">In stock</span>
} }
```

`@let` guarda el resultado de una expresión para usarlo varias veces en la plantilla. `@if`, `@else if` y `@else` funcionan como en TypeScript.

La plantilla no debería filtrar ni ordenar listas, porque esa expresión se vuelve a evaluar en cada detección de cambios. Para eso está `computed`.

### Signals

Un signal es un valor que avisa cuando cambia. Se lee llamándolo como función y se escribe con `set` o `update`.

```ts
const query = signal('');
query.set('key');
query.update((value) => value.toUpperCase());
console.log(query()); // 'KEY'
```

`computed` deriva un valor de otros signals. Solo se recalcula cuando cambia algo que leyó y mientras tanto guarda el resultado.

```ts
protected readonly visibleProducts = computed(() => {
  const query = this.query().trim().toLowerCase();
  const category = this.category();

  return this.products().filter(
    (product) =>
      (!category || product.category === category) && product.name.toLowerCase().includes(query),
  );
});
```

Las apps nuevas de Angular 22 no usan zone.js, y todos los componentes son `OnPush` por defecto. Angular repinta un componente cuando cambia un signal que su plantilla lee, cuando ocurre un evento de su plantilla o cuando recibe un input nuevo. Por eso el estado de la interfaz vive en signals.

Si el estado es una lista o un objeto, la función que recibe `update` devuelve una copia nueva en lugar de modificar la existente:

```ts
this.cart.update((lines) => [...lines, { product, quantity: 1 }]);
```

`effect` también existe. Sirve para efectos secundarios como logging o integrar una librería externa, y casi nunca hace falta para mostrar datos. En este lab no se usa.

### Inputs, outputs y model

Los datos bajan del padre al hijo con `input()` y los eventos suben con `output()`.

```ts
export class ProductCard {
  readonly product = input.required<Product>();
  readonly added = output<Product>();
}
```

```html
<app-product-card [product]="product" (added)="added.emit($event)" />
```

Dentro del hijo, un input es un signal de solo lectura, así que se puede usar en un `computed`. `input.required` obliga al padre a pasar el valor y el compilador lo verifica.

`model()` es un input que el hijo también puede escribir. El padre lo enlaza en las dos direcciones con `[( )]`:

```ts
export class SearchBox {
  readonly query = model('');
}
```

```html
<app-search-box [(query)]="query" />
```

En Gear Shop el carrito vive en `App`, el padre común del header, el catálogo y el resumen. El catálogo emite `added` y `App` actualiza su signal. El header recibe el contador y el resumen recibe las líneas, los dos por input. En el Lab 2 ese estado pasa a un servicio.

### Directivas

Una directiva agrega comportamiento a un elemento que ya existe. A diferencia de un componente, no tiene plantilla. `@if` y `@for` reemplazaron a `*ngIf` y `*ngFor`, así que hoy lo más común es escribir directivas de atributo.

`CategoryAccent` recibe una categoría y deja su color en el elemento como variable CSS:

```ts
@Directive({
  selector: '[appCategoryAccent]',
  host: {
    '[style.--accent]': 'accent()',
  },
})
export class CategoryAccent {
  readonly category = input.required<Category>({ alias: 'appCategoryAccent' });

  protected readonly accent = computed(() => ACCENTS[this.category()]);
}
```

```html
<article class="card" [appCategoryAccent]="product().category">...</article>
```

`host` enlaza propiedades, clases, estilos y eventos del elemento donde se aplica la directiva. Reemplaza a `@HostBinding` y `@HostListener`. El `alias` permite pasar el valor con el mismo nombre del selector. La misma directiva pinta la card del catálogo y la miniatura del carrito, por eso vive en `shared/`.

### Pipes

Un pipe transforma un valor dentro de la plantilla. Se agrega a `imports` del componente que lo usa.

```html
<span class="price">{{ product().price | currency }}</span>
<p>Released {{ product().releasedAt | date: 'MMM y' }}</p>
<span>{{ product().category | titlecase }}</span>
```

`currency` usa USD si no se le pasa una moneda, y `currency: 'EUR'` mostraría euros. `json` sirve para depurar un objeto en la plantilla:

```html
<pre>{{ cart() | json }}</pre>
```

`currency`, `date` y `titlecase` son puros. Angular solo los vuelve a ejecutar cuando cambia el valor de entrada.
