# Convenciones del Proyecto Will-Cloud — MercadoShop

> Documento vivo. Toda nueva vista/controlador/modelo debe adherir a estas
> convenciones. PRs que no las respeten serán revisados para alinearlas.

---

## 1) Arquitectura general (MVC en App Router)

```
src/
├── app/                          # Capa Vista + ruteo
│   ├── (auth)/                   # Grupo de rutas públicas (login, etc.)
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/              # Grupo de rutas autenticadas
│   │   ├── layout.tsx            # Sidebar + Navbar
│   │   ├── tiendas/
│   │   │   ├── page.tsx          # Vista (Server Component)
│   │   │   ├── columns.tsx       # Definición de columnas DataTable
│   │   │   └── actions.ts        # Controlador (Server Actions)
│   │   ├── roles/
│   │   ├── usuarios/
│   │   └── permisos/
│   ├── api/                      # Endpoints HTTP (consumo externo)
│   │   └── health/
│   │       └── route.ts
│   ├── layout.tsx                # Root layout
│   └── globals.css
│
├── lib/                          # Capa Modelo + utilidades
│   ├── db/
│   │   ├── pool.ts               # Singleton mysql2/promise
│   │   ├── query.ts              # Helper `query()` y `transaction()`
│   │   └── models/               # Modelos por tabla/entidad
│   │       ├── TUsuarioAdmin.ts
│   │       ├── TRol.ts
│   │       ├── TPermiso.ts
│   │       └── TTienda.ts
│   ├── auth/
│   │   ├── session.ts            # getSessionAdmin() server-side
│   │   ├── hash.ts               # bcryptjs wrap
│   │   └── guards.ts             # requireRole(), requirePermission()
│   ├── env.ts                    # Validación zod de process.env
│   └── utils.ts                  # cn() para clsx + tailwind-merge
│
├── components/                   # Componentes UI reutilizables
│   ├── ui/                       # shadcn/ui (button, input, table, etc.)
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Navbar.tsx
│   │   └── Breadcrumbs.tsx
│   └── data-table/
│       ├── DataTable.tsx         # Server-side paginated
│       ├── DataTablePagination.tsx
│       └── DataTableToolbar.tsx
│
└── middleware.ts                 # Gate de sesión y permisos
```

**Reglas:**

- **Modelo (`lib/db/models/*.ts`)**: encapsula SQL. Exporta funciones tipo
  `findAll(filters)`, `findById(id)`, `create(payload)`, `update(id, payload)`,
  `delete(id)`. **Nunca** se hace `import { query }` desde una vista o un
  endpoint: el controlador es el único que llama al modelo.
- **Controlador**: hay dos tipos:
  1. **Server Actions** (`actions.ts`): mutaciones disparadas por formularios
     o tablas. Usadas como `form action={myAction}` o `await myAction()` desde
     Client Components.
  2. **API Routes** (`app/api/.../route.ts`): solo para consumo externo
     (webhooks, integraciones, mobile, etc.). No exponen lógica de negocio que
     la UI también use.
- **Vista (`page.tsx`)**: Server Component por defecto. Pasa datos al Client
  Component solo si necesita interactividad. Aplica gating con
  `requireRole()` o `requirePermission()` en el `layout` del grupo `(dashboard)`.

---

## 2) Convenciones de UI

- **Estilo**: Enterprise / corporativo, dashboard denso.
- **Sistema**: shadcn/ui (no se instala como dependencia, se copian los
  componentes a `components/ui/`). Sobre Radix UI primitivos.
- **Estilos**: Tailwind CSS. Paleta neutra `slate` o `zinc`. Acento `blue-600`.
- **Tipografía**: `text-xs` para celdas de tabla, `text-sm` para body, `text-base`
  para headings. Filas de tabla `h-9` (densidad alta).
- **Iconografía**: `lucide-react` exclusivamente.
- **Dark mode**: opcional, gestionado con `next-themes` (Tarea 2+).
- **Layout**:
  - `Sidebar` fijo a la izquierda (ancho 256 px, colapsable a 64 px).
  - `Navbar` superior con buscador, notificaciones, perfil.
  - `Breadcrumbs` justo bajo la Navbar.
- **Estados**: siempre manejar `loading`, `empty`, `error` en cada vista.

---

## 3) Convenciones de Grid / DataTable

Para todas las listas (Tiendas, Usuarios, Roles, Permisos, PQRS):

- **Server-side**: el Server Component recibe `searchParams` con
  `page`, `pageSize`, `sort`, `filter`, `q`.
- **Contrato del modelo**: las funciones `findAll` devuelven
  `{ rows: T[], total: number }`.
- **Componente**: `<DataTable columns={...} data={rows} total={total} />`
  en `components/data-table/`.
- **Columnas**: definidas en `columns.tsx` por página. Usan helpers de
  TanStack Table (`createColumnHelper`).
- **Filtros**: por columna con `DataTableFacetedFilter`. Búsqueda global con
  `q` (LIKE sobre columnas indexadas).
- **Acciones en fila**: dropdown con `DropdownMenu` (Editar, Cambiar estado,
  Eliminar). Confirmaciones con `<AlertDialog>` de shadcn.
- **Bulk actions**: barra inferior cuando hay selección múltiple.
- **Paginación**: 10 / 25 / 50 / 100. Default 25.

---

## 4) Convenciones de Permisos (RBAC)

- Todo endpoint / Server Action llama a `requirePermission("MODULO.ACCION")`.
- `requirePermission` lee la sesión, consulta los permisos del rol y compara.
- La UI **oculta** controles que el usuario no puede usar, **pero el
  backend siempre valida** (defense in depth).
- Catálogo de permisos congelado en `db/init.sql` (ver `TPermiso`).
- Constantes tipadas en `lib/auth/permissions.ts`:
  ```ts
  export const P = {
    TIENDAS: {
      CREATE: "TIENDAS.CREATE",
      READ:   "TIENDAS.READ",
      UPDATE: "TIENDAS.UPDATE",
      DELETE: "TIENDAS.DELETE",
    },
    // ...
  } as const;
  ```

---

## 5) Convenciones de Git

- **Branching**: `main` (protegida), `feature/<scope>-<short-desc>` para
  features, `fix/<scope>-<short-desc>` para bugs.
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/).
  - `feat(scope): description`
  - `fix(scope): description`
  - `chore(scope): description`
  - `refactor(scope): description`
  - `docs(scope): description`
- **Scopes**: `auth`, `roles`, `permisos`, `tiendas`, `usuarios`, `pqrs`,
  `ui`, `infra`, `db`, `env`, `docker`.
- **PRs**: título conventional, descripción con: contexto, cambios, capturas
  (si UI), checklist de pruebas.

---

## 6) Seguridad

- `cPassword` siempre se hashea con `bcryptjs` rounds 10+. Nunca se loguea.
- Variables sensibles **solo** en `.env` (no en código). `lib/env.ts` valida
  con `zod` y falla en build si falta alguna crítica.
- HTTP headers endurecidos configurados en `next.config.ts`.
- Sesiones de admin: cookie `httpOnly`, `sameSite=lax`, `secure` en prod.
- CSRF: los Server Actions de Next.js ya incluyen protección nativa; no
  añadir capas extra salvo necesidad explícita.
