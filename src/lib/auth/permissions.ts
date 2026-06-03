/**
 * Constantes tipadas de permisos (RBAC).
 * El `cCodigo` debe coincidir EXACTAMENTE con los valores en `TPermiso.cCodigo`.
 *
 * Uso:
 *   import { P } from "@/lib/auth/permissions";
 *   if (await hasPermission(userId, P.TIENDAS.UPDATE)) { ... }
 */
export const P = {
  DASHBOARD: {
    READ: "DASHBOARD.READ",
  },
  TIENDAS: {
    CREATE: "TIENDAS.CREATE",
    READ: "TIENDAS.READ",
    UPDATE: "TIENDAS.UPDATE",
    DELETE: "TIENDAS.DELETE",
    EXPORT: "TIENDAS.EXPORT",
    APPROVE: "TIENDAS.APPROVE",
  },
  USUARIOS: {
    CREATE: "USUARIOS.CREATE",
    READ: "USUARIOS.READ",
    UPDATE: "USUARIOS.UPDATE",
    DELETE: "USUARIOS.DELETE",
    EXPORT: "USUARIOS.EXPORT",
    APPROVE: "USUARIOS.APPROVE",
  },
  ROLES: {
    CREATE: "ROLES.CREATE",
    READ: "ROLES.READ",
    UPDATE: "ROLES.UPDATE",
    DELETE: "ROLES.DELETE",
  },
  PERMISOS: {
    READ: "PERMISOS.READ",
    UPDATE: "PERMISOS.UPDATE",
  },
  PQRS: {
    CREATE: "PQRS.CREATE",
    READ: "PQRS.READ",
    UPDATE: "PQRS.UPDATE",
    DELETE: "PQRS.DELETE",
    APPROVE: "PQRS.APPROVE",
  },
  MEMBRESIAS: {
    CREATE: "MEMBRESIAS.CREATE",
    READ: "MEMBRESIAS.READ",
    UPDATE: "MEMBRESIAS.UPDATE",
    DELETE: "MEMBRESIAS.DELETE",
    APPROVE: "MEMBRESIAS.APPROVE",
  },
  CONFIG: {
    READ: "CONFIG.READ",
    UPDATE: "CONFIG.UPDATE",
  },
} as const;

export type PermissionCode =
  | (typeof P)[keyof typeof P][keyof (typeof P)[keyof typeof P]]
  | string;

export const ROLES = {
  ADMIN_SUPER: "ADMIN_SUPER",
  ADMIN_ASISTENTE: "ADMIN_ASISTENTE",
  VENDEDOR: "VENDEDOR",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];
