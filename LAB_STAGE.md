# Lab 02 - Servicios, rutas, HTTP, formularios y login

Segundo corte ejecutable. Gear Shop lee los productos de la API local, tiene rutas para catálogo, detalle, login, checkout y confirmación, y crea órdenes con un formulario reactivo. Para comprar hay que iniciar sesión.

## Material

- [Inicio local](README.md).
- [Teoría y ejemplos](LAB_THEORY.md).

## Teoría

- [Servicios e inyección de dependencias](LAB_THEORY.md#servicios-e-inyección-de-dependencias): `@Service()`, `inject()` y estado compartido.
- [Rutas](LAB_THEORY.md#rutas): `app.routes.ts`, `<router-outlet />`, `routerLink` y carga diferida.
- [Parámetros de ruta como inputs](LAB_THEORY.md#parámetros-de-ruta-como-inputs): `:id` y `?returnUrl=` con `withComponentInputBinding()`.
- [HTTP](LAB_THEORY.md#http): `httpResource` para leer y `HttpClient` para escribir.
- [Proxy de desarrollo y CORS](LAB_THEORY.md#proxy-de-desarrollo-y-cors): por qué `/api` funciona sin CORS.
- [Formularios reactivos](LAB_THEORY.md#formularios-reactivos): grupo, validadores y errores, y por qué no Signal Forms.
- [Login](LAB_THEORY.md#login): la sesión en un servicio y el token que devuelve la API.
- [Interceptores](LAB_THEORY.md#interceptores): el middleware del cliente HTTP.
- [Guards](LAB_THEORY.md#guards): quién puede entrar a una ruta.

## Estructura

- `core/services/cart/cart-store.ts`: servicio con el estado del carrito.
- `core/services/auth/auth-store.ts`: la sesión en un signal, con `login()` y `logout()`.
- `core/services/orders/orders-api.ts`: `POST /api/orders` con `HttpClient`.
- `core/interceptors/auth-interceptor.ts`: agrega `Authorization: Bearer <token>` y vuelve al login con un 401.
- `core/guards/auth-guard.ts`: manda al login a quien no tiene sesión.
- `core/guards/cart-not-empty-guard.ts`: manda al catálogo si el carrito está vacío.
- `core/interface/`: suma `order.types.ts` y `auth.types.ts`.
- `app.routes.ts`: rutas con `loadComponent`, `title` y guards.
- `app.config.ts`: `withComponentInputBinding()` y `provideHttpClient(withInterceptors(...))`.
- `layout/header/`: navegación, carrito y sesión.
- `pages/catalog/catalog.ts`: página `/products` con `httpResource`.
- `pages/catalog/product-detail/`: página `/products/:id`.
- `pages/login/`: formulario de login.
- `pages/checkout/`: formulario reactivo que crea la orden.
- `pages/orders/order-confirmation/`: página `/orders/:id`.
- `pages/not-found/`: página para las rutas que no existen.
- `src/proxy.conf.json`: reenvía `/api` a `http://localhost:4300`.

## Recorrido

Se parte de `lab/01-fundamentos`. La API corre en otra terminal con `npm run api`. Si alguien se pierde, `git switch lab/02-aplicacion` trae el resultado.

Igual que en el Lab 1, los estilos se traen desde esta rama después de generar cada componente:

```bash
git restore --source lab/02-aplicacion -- src/app/layout/header/header.css
```

### 1. Repaso y punto de partida (5 min)

1. Recordar dónde vive hoy el estado: el carrito en `App` y los productos en `core/constant/products.constant.ts`.
2. Levantar la API y abrir `http://localhost:4300/api/products`.

### 2. Servicios e inyección de dependencias (15 min)

1. `npx ng g s core/services/cart/cart-store`.
2. Mover `cart`, `cartCount`, `addToCart` y `removeFromCart` de `App` a `CartStore`. El signal queda privado y se expone con `asReadonly()`.
3. Inyectar `CartStore` con `inject()` en `Header` y en `Catalog`. `Header` ya no necesita el input `cartCount` y `Catalog` ya no necesita el output `added`.

Checkpoint: el carrito funciona igual que antes, pero `App` ya no tiene lógica.

### 3. Rutas (20 min)

1. En `app.routes.ts`, agregar `products`, la redirección de `''` y la ruta `**` con `npx ng g c pages/not-found`.
2. Convertir `App` en el shell con `<app-header />` y `<router-outlet />`. El header suma la navegación con `routerLink` y `routerLinkActive`, y el layout de dos columnas pasa a `catalog.html`.
3. `npx ng g c pages/catalog/product-detail` con la ruta `products/:id`. Agregar `withComponentInputBinding()` en `app.config.ts` y declarar `id = input.required<string>()`.
4. Enlazar el nombre de cada producto con `[routerLink]="['/products', product().id]"`.
5. Usar `loadComponent` en todas las rutas y revisar los chunks con `npm run build`.

Checkpoint: navegar entre catálogo, detalle y una URL inventada sin recargar la página.

### 4. HTTP (20 min)

1. Crear `src/proxy.conf.json` y registrarlo como `proxyConfig` en `angular.json`. Reiniciar `npm start`.
2. En `Catalog`, cambiar `signal(PRODUCTS)` por `httpResource<Product[]>(() => '/api/products')` y borrar `core/constant/products.constant.ts`.
3. Mostrar los estados con `isLoading()`, `error()` y `hasValue()`. Agregar el botón que llama a `reload()`.
4. En el detalle, pedir el producto con `httpResource` usando `this.id()`.
5. Apagar la API y ver el estado de error.

Checkpoint: la pestaña Network muestra `GET /api/products` contra `localhost:4200` y la terminal de la API registra la llamada.

### 5. Formularios reactivos (25 min)

1. `npx ng g c pages/checkout`, `npx ng g interface core/interface/order --type=types` y `npx ng g s core/services/orders/orders-api`. Agregar `order.types.ts` a `core/interface/index.ts`.
2. Crear el formulario con `NonNullableFormBuilder` y los validadores `required`, `minLength`, `email` y `maxLength`.
3. Enlazar la plantilla con `[formGroup]`, `formControlName` y `(ngSubmit)`. Mostrar los errores con `touched` y `hasError`.
4. En `placeOrder()`, marcar todo como tocado si el formulario es inválido. Si es válido, llamar a `OrdersApi.create`, navegar a `/orders/:id` y después vaciar el carrito.
5. `npx ng g c pages/orders/order-confirmation` con su ruta y su `httpResource`.
6. Intentar crear la orden. La API responde 401 porque todavía no hay login, y el checkout muestra el mensaje.

Checkpoint: el formulario valida cada campo y el checkout muestra el error que devuelve la API.

### 6. Login, interceptor y guards (30 min)

1. `npx ng g interface core/interface/auth --type=types`, agregarla a `index.ts`, y `npx ng g s core/services/auth/auth-store`. La sesión vive en un signal privado. `login()` hace `POST /api/auth/login` y guarda la sesión con `tap`, y `logout()` la borra.
2. `npx ng g c pages/login` con su ruta. Es un formulario reactivo con `email` y `password` que llama a `login()` y después navega a `returnUrl`.
3. `npx ng g interceptor core/interceptors/auth`. Agregar `Authorization: Bearer <token>` con `req.clone` y, si la API responde 401, hacer logout y volver al login. Registrarlo con `provideHttpClient(withInterceptors([authInterceptor]))`.
4. `npx ng g guard core/guards/auth --implements=CanActivate` y agregarlo a `checkout` y a `orders/:id`. Redirige a `/login` con `returnUrl`.
5. `npx ng g guard core/guards/cart-not-empty --implements=CanActivate` y agregarlo a `checkout` después de `authGuard`.
6. En el header, mostrar el nombre del usuario y el botón Log out, o el link Log in si no hay sesión.

Checkpoint: Checkout sin sesión lleva al login y vuelve al checkout después de entrar. La pestaña Network muestra la cabecera `Authorization` en `POST /api/orders` y la orden termina en la confirmación.

### 7. Cierre (5 min)

1. `npm run build` y revisar un chunk por ruta.
2. Mencionar `npm test`, que corre Vitest, y los [siguientes pasos](LAB_THEORY.md#siguientes-pasos).

## Ampliación oficial

- https://angular.dev/essentials/dependency-injection
- https://angular.dev/guide/di/creating-and-using-services
- https://angular.dev/guide/routing/define-routes
- https://angular.dev/guide/routing/navigate-to-routes
- https://angular.dev/guide/routing/read-route-state
- https://angular.dev/guide/routing/route-guards
- https://angular.dev/guide/http/http-resource
- https://angular.dev/guide/http/making-requests
- https://angular.dev/guide/http/interceptors
- https://angular.dev/tools/cli/serve#proxying-to-a-backend-server
- https://angular.dev/guide/forms/reactive-forms
- https://angular.dev/guide/forms/form-validation
- https://docs.nestjs.com/guards

## Validación

```bash
npm run build
npm test
```
