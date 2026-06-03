# MercadoShop Web — Panel de Administración Central

MVP del módulo **Admin Central** (God Mode) para el "Proyecto Will - Cloud".
Plataforma SaaS / marketplace multi-tienda para centralizar operaciones,
gestión de tiendas, usuarios, roles y membresías.

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Lenguaje | TypeScript 5 (strict) |
| Estilos | Tailwind CSS 3 + shadcn/ui (Radix) |
| Iconos | lucide-react |
| DB driver | mysql2/promise |
| Auth | bcryptjs + cookies server-side (custom) |
| Validación | zod |
| DB | MySQL 8.0 |
| Infra | Docker + Docker Compose |

---

## Requisitos

- **Docker Desktop** con integración WSL2 activada (si usas WSL).
- **Node.js 20+** y npm (solo si vas a correr scripts locales sin Docker).
- **MySQL 8** (opcional, solo si usas el modo "DB externa").

---

## Arranque rápido

### 1) Variables de entorno

```bash
cp .env.example .env
# Edita .env si quieres cambiar credenciales o apuntar a una DB externa.
```

### 2A) Modo local (MySQL dentro de Docker) — recomendado para dev

```bash
docker compose --profile local-db --profile tools up --build
```

Esto levanta:
- `db` → MySQL 8 en `localhost:3306` con la semilla completa.
- `web` → Next.js en `http://localhost:3000`.
- `phpmyadmin` → inspección visual en `http://localhost:8080`.

### 2B) Modo DB externa (LAN o Internet)

```bash
# 1) Edita .env y cambia:
#      DB_HOST=192.168.1.50      (LAN)
#      DB_HOST=mysql.mi-vps.com  (Internet)
# 2) Asegúrate de que la DB destino esté creada y accesible.
# 3) Si es la primera vez en esa DB, importa db/init.sql manualmente:
#      mysql -h <HOST> -u <USER> -p < db/init.sql
# 4) Levanta solo el panel:
docker compose up --build
```

---

## Credenciales semilla (Super-Admin)

Tras el primer arranque del contenedor `db`, queda creado:

| Campo | Valor |
|---|---|
| Correo | `admin@mercadoshop.com` |
| Contraseña | `Admin123*` |
| Rol | `ADMIN_SUPER` (todos los permisos) |

> ⚠️ **IMPORTANTE — Seguridad**
>
> - Esta contraseña es de **desarrollo**. Antes de cualquier despliegue,
>   cámbiala desde la UI o regenera el hash con:
>   ```bash
>   node -e "console.log(require('bcryptjs').hashSync('TU_NUEVA_PASS', 10))"
>   ```
>   y actualiza `cPassword` en `TUsuarioAdmin`.
> - Cambia también `NEXTAUTH_SECRET` por una cadena aleatoria de 64+ chars:
>   ```bash
>   openssl rand -base64 48
>   ```

---

## Estructura

```
mercadoshop-web/
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
├── next.config.ts
├── .env.example
├── docs/
│   └── CONVENTIONS.md
├── db/
│   └── init.sql                # Esquema + RBAC + 33 deptos + 1122 municipios DANE + seed admin
└── scripts/
    └── check-db.js             # Healthcheck previo a next start
```

La estructura completa de `src/` (modelos, vistas, controladores) se
despliega a partir de la **Tarea 2**. Ver `docs/CONVENTIONS.md`.

---

## Semilla de la base de datos

`db/init.sql` crea, en este orden:

1. Las 24 tablas del esquema original (sin modificar ninguna columna).
2. 5 tablas nuevas para RBAC (`TAccion`, `TModulo`, `TPermiso`,
   `TRolPermiso`, `TUsuarioAdminRol`).
3. Semilla completa de Colombia: **33 departamentos + 1 122 municipios**
   con códigos DANE.
4. Estados de pedido, categorías raíz, roles (`ADMIN_SUPER`,
   `ADMIN_ASISTENTE`, `VENDEDOR`).
5. Módulos, acciones, permisos derivados y asignación
   `ADMIN_SUPER` ↔ todos los permisos.
6. Usuario Super-Admin (`admin@mercadoshop.com` / `Admin123*`) vinculado a
   `ADMIN_SUPER`.

> **Nota sobre los municipios DANE**: el set completo está embebido. Si
> encuentras 1-3 nombres con mayúsculas/acentuación distintas a la versión
> canónica del DANE, son fácilmente corregibles — el `init.sql` lleva un
> bloque de comentarios al final con instrucciones de ajuste.

---

## Comandos útiles

```bash
# Validar conexión a la DB (con la .env cargada)
docker compose exec web node scripts/check-db.js

# Inspeccionar logs del panel
docker compose logs -f web

# Reiniciar solo la base de datos (¡BORRA LOS DATOS!)
docker compose --profile local-db down -v
docker compose --profile local-db up
```

---

## Próximas tareas

- [x] **Tarea 1** — Infraestructura y Base de Datos *(este commit)*
- [ ] **Tarea 2** — Configuración Next.js y MVC (estructura `src/`, conexión
      `mysql2`, layout corporativo).
- [ ] **Tarea 3** — Autenticación (Login / Logout contra `TUsuarioAdmin`).
- [ ] **Tarea 4** — Módulo de Roles y Permisos (CRUD + RBAC).
- [ ] **Tarea 5** — Administración de Tiendas y Membresías.
