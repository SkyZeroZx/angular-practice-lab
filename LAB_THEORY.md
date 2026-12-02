# Lab 02 - Servicios, rutas, HTTP, formularios y login - Teoría y ejemplos

Esta sesión convierte el catálogo del Lab 1 en una aplicación. El estado pasa a un servicio, aparecen las rutas, los datos vienen de una API y las órdenes se crean con un formulario. Para comprar hay que iniciar sesión. Los ejemplos salen del código de esta rama.

## Navegación

- [Inicio local](README.md).
- [Temario y recorrido](LAB_STAGE.md).

## Teoría Angular

### Servicios e inyección de dependencias

Un servicio es una clase con `@Service()`. Angular crea una sola instancia para toda la app y se la entrega a quien la pida con `inject()`. Es la misma idea que un `@Service` de Spring o un provider de NestJS.

```ts
@Service()
export class CartStore {
  private readonly lines = signal<CartLine[]>([]);

  readonly items = this.lines.asReadonly();
  readonly count = computed(() => this.lines().reduce((count, line) => count + line.quantity, 0));

  remove(productId: number) {
    this.lines.update((lines) => lines.filter((line) => line.product.id !== productId));
  }

  clear() {
    this.lines.set([]);
  }
}
```

```ts
export class Header {
  protected readonly cart = inject(CartStore);
}
```

Los servicios viven en `core/services`, con una carpeta por dominio: `cart`, `orders` y `auth`. El signal es privado y afuera solo se ve su versión de solo lectura, así que cualquier cambio pasa por los métodos del servicio. El header, el catálogo, el detalle y el checkout leen el mismo `CartStore`, y todos se actualizan cuando cambia.

`@Service()` llegó en Angular 22. En proyectos anteriores van a ver `@Injectable({ providedIn: 'root' })`, que hace lo mismo. `inject()` se llama en la declaración de los campos o en el constructor, que es cuando Angular construye la clase.

### Rutas

Las rutas se declaran en `app.routes.ts` y se registran con `provideRouter` en `app.config.ts`. El router pinta el componente de la ruta activa dentro de `<router-outlet />`.

Ejemplo mínimo:

```ts
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    title: 'Products · Gear Shop',
    loadComponent: () => import('./pages/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'checkout',
    title: 'Checkout · Gear Shop',
    canActivate: [authGuard, cartNotEmptyGuard],
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
```

Gana la primera ruta que coincide, por eso `**` va al final. `title` cambia el título de la pestaña. `loadComponent` separa cada página en su propio archivo JavaScript, que el navegador descarga recién cuando se navega a esa ruta. `npm run build` los lista como lazy chunks.

Para navegar desde la plantilla se usa `routerLink`. `routerLinkActive` agrega una clase mientras la ruta está activa:

```html
<a routerLink="/products" routerLinkActive="active">Products</a>
<a [routerLink]="['/products', product().id]">{{ product().name }}</a>
```

Desde código se navega con el servicio `Router`:

```ts
this.router.navigate(['/orders', order.id]);
```

### Parámetros de ruta como inputs

Con `withComponentInputBinding()` el router pasa los parámetros de la URL a los inputs del componente que tengan el mismo nombre.

```ts
provideRouter(routes, withComponentInputBinding());
```

```ts
export class ProductDetail {
  readonly id = input.required<string>();

  protected readonly product = httpResource<Product>(() => `/api/products/${this.id()}`);
}
```

En `/products/3`, `id()` vale `'3'`. Los parámetros de la URL siempre llegan como texto. Con los query params pasa lo mismo, y en `/login?returnUrl=%2Fcheckout` el input `returnUrl` de `Login` vale `'/checkout'`.

### HTTP

Desde Angular 21, `HttpClient` se puede inyectar sin configurar nada, y desde Angular 22 usa `fetch` en lugar de `XMLHttpRequest`. `provideHttpClient` solo hace falta para agregar funcionalidades, como los interceptores.

Para leer datos, `httpResource` hace la petición y expone el resultado como signals:

```ts
protected readonly products = httpResource<Product[]>(() => '/api/products');
```

```html
@if (products.isLoading()) {
<div class="loading-bar"></div>
} @else if (products.error()) {
<button (click)="products.reload()">Try again</button>
} @else if (products.hasValue()) {
<p>{{ products.value().length }} products</p>
}
```

La petición sale apenas se crea el componente. Si la función lee un signal, como `this.id()` en el detalle, `httpResource` vuelve a pedir los datos cuando ese signal cambia y cancela la petición anterior. Leer `value()` cuando hubo un error lanza una excepción, por eso antes se pregunta con `hasValue()`.

Para escribir se usa `HttpClient` dentro de un servicio:

```ts
@Service()
export class OrdersApi {
  private readonly http = inject(HttpClient);

  create(order: NewOrder) {
    return this.http.post<Order>('/api/orders', order);
  }
}
```

`HttpClient` devuelve un `Observable`, y la petición no sale hasta que alguien hace `subscribe`:

```ts
this.ordersApi.create({ customer: this.form.getRawValue(), items }).subscribe({
  next: (order) => this.router.navigate(['/orders', order.id]),
  error: (error: HttpErrorResponse) => this.errorMessage.set(error.error?.message),
});
```

El tipo de `post<Order>` no se valida en tiempo de ejecución. Solo le dice a TypeScript qué esperar, y si la API responde otra cosa el compilador no se entera.

### Proxy de desarrollo y CORS

La app corre en `http://localhost:4200` y la API en `http://localhost:4300`. Son orígenes distintos, así que el navegador bloquea la llamada si la API no responde con cabeceras CORS. La API del lab no llama a `enableCors()` a propósito.

En desarrollo el servidor de Angular hace de proxy. La app llama a `/api/products` en su mismo origen y el servidor reenvía la petición a la API:

```json
{
  "/api/**": {
    "target": "http://localhost:4300",
    "secure": false
  }
}
```

```json
"serve": {
  "builder": "@angular/build:dev-server",
  "options": {
    "proxyConfig": "src/proxy.conf.json"
  }
}
```

El proxy solo existe en `ng serve`. En producción lo normal es servir la app y la API bajo el mismo dominio, o configurar CORS en el backend. Después de cambiar `proxy.conf.json` hay que reiniciar `npm start`.

### Formularios reactivos

Angular tiene tres APIs de formularios: template-driven, reactivos y Signal Forms. Signal Forms es la recomendada para apps nuevas, pero recién es estable desde Angular 22. En Angular 21 era experimental. Por eso este lab usa formularios reactivos, que es lo que van a encontrar en la mayoría de proyectos existentes. En Signal Forms los validadores, los estados y el envío siguen la misma lógica.

El formulario se define en la clase:

```ts
private readonly fb = inject(NonNullableFormBuilder);

protected readonly form = this.fb.group({
  fullName: ['', [Validators.required, Validators.minLength(3)]],
  email: ['', [Validators.required, Validators.email]],
  address: ['', Validators.required],
  notes: ['', Validators.maxLength(140)],
});
```

Y se enlaza en la plantilla:

```html
<form [formGroup]="form" (ngSubmit)="placeOrder()">
  <input id="email" class="input" type="email" formControlName="email" />
  @if (form.controls.email.touched && form.controls.email.hasError('email')) {
  <p class="field-error">Enter a valid email.</p>
  }
  <button type="submit">Place order</button>
</form>
```

Cada control sabe su valor, si es válido y si el usuario ya lo tocó. Angular también agrega las clases `ng-touched`, `ng-invalid` y `ng-dirty` al input, y `src/styles.css` las usa para pintar el borde en rojo.

`NonNullableFormBuilder` hace que `reset()` vuelva al valor inicial en lugar de `null`, y que `getRawValue()` tenga el tipo exacto del modelo. Al enviar, si el formulario es inválido se marca todo como tocado para que aparezcan los errores:

```ts
if (this.form.invalid) {
  this.form.markAllAsTouched();
  return;
}
```

La validación del frontend no reemplaza a la del backend. La API repite las mismas reglas en `CreateOrderDto` con class-validator, revisa el stock y responde 400 o 409 con un mensaje que el checkout muestra.

### Login

El login de Gear Shop es mínimo. La API recibe email y contraseña, guarda un token en memoria y lo devuelve junto con el usuario. Los tipos `Credentials`, `Session` y `User` están en `core/interface/auth.types.ts`. La app guarda la respuesta en un servicio:

```ts
@Service()
export class AuthStore {
  private readonly http = inject(HttpClient);
  private readonly session = signal<Session | null>(null);

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  login(credentials: Credentials) {
    return this.http
      .post<Session>('/api/auth/login', credentials)
      .pipe(tap((session) => this.session.set(session)));
  }

  logout() {
    this.session.set(null);
  }
}
```

`tap` guarda la sesión cuando llega la respuesta y deja pasar el valor sin cambios. El componente `Login` es otro formulario reactivo. Al enviarlo llama a `login()` y navega a la URL que pidió el guard:

```ts
this.auth.login(this.form.getRawValue()).subscribe({
  next: () => this.router.navigateByUrl(this.returnUrl() ?? '/products'),
  error: (error: HttpErrorResponse) => this.errorMessage.set(error.error?.message),
});
```

La sesión vive en memoria, igual que el carrito, así que al recargar la página hay que volver a entrar. Guardarla en `sessionStorage` lo evita, pero cualquier script que corra en la página puede leerla. Por eso muchas apps prefieren una cookie `HttpOnly` que pone el backend.

Del lado de la API, `AuthGuard` de NestJS lee la cabecera `Authorization`, busca el token y deja el usuario en la petición. `OrdersController` usa ese guard, así que crear o leer una orden sin token responde 401.

### Interceptores

Un interceptor es una función que ve pasar cada petición y cada respuesta de `HttpClient`. En backend sería un middleware o un filtro HTTP. Los interceptores viven en `core/interceptors`. Gear Shop usa uno para mandar el token:

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  const token = req.url.startsWith('/api/') ? auth.token() : null;
  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
```

```ts
provideHttpClient(withInterceptors([authInterceptor]));
```

La petición es inmutable, así que se clona con el cambio. `next` la pasa al siguiente interceptor o al servidor. El token solo se agrega a las llamadas a `/api/`, así no viaja a otro dominio.

`catchError` ve las respuestas con error. Un 401 con token significa que la API ya no lo reconoce, por ejemplo porque se reinició y perdió sus sesiones. En ese caso el interceptor cierra la sesión y vuelve al login. `httpResource` también pasa por los interceptores porque usa `HttpClient` por debajo.

### Guards

Un guard decide si se puede entrar a una ruta. Devuelve `true`, `false` o la URL a la que hay que redirigir. Los dos guards de Gear Shop viven en `core/guards`.

```ts
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  return auth.isLoggedIn()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

`state.url` es la URL a la que se quería entrar. El guard la manda como `returnUrl` y el login vuelve ahí al terminar.

Una ruta puede tener varios guards. Si más de uno redirige, gana el primero del arreglo:

```ts
{ path: 'checkout', canActivate: [authGuard, cartNotEmptyGuard], loadComponent: ... }
```

`cartNotEmptyGuard` manda a `/products` si el carrito está vacío:

```ts
export const cartNotEmptyGuard: CanActivateFn = () => {
  const cart = inject(CartStore);
  const router = inject(Router);

  return cart.count() > 0 ? true : router.parseUrl('/products');
};
```

Un guard controla la navegación. No protege datos, porque todo el código del frontend llega al navegador y se puede saltar. La autorización se valida en el backend, y por eso la API rechaza `POST /api/orders` sin token aunque alguien se salte `authGuard`.

### Siguientes pasos

- Signal Forms, estable desde Angular 22: https://angular.dev/essentials/signal-forms
- Testing con Vitest: https://angular.dev/guide/testing
- `@defer` para cargar partes de una página: https://angular.dev/guide/templates/defer
- SSR y prerender: https://angular.dev/guide/ssr
