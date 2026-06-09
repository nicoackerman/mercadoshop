-- ======================================================
# MercadoShop Web — db/seed-minimal.sql
# ======================================================
# Inserciones mínimas para que el login funcione:
#   - 5 estados de pedido
#   - 5 categorías raíz
#   - 3 roles base
#   - 6 acciones RBAC
#   - 8 módulos
#   - 48 permisos derivados (módulo × acción)
#   - 54 asignaciones rol→permiso
#   - 1 super-admin
#   - 1 vínculo admin→rol
#
# Credenciales del admin creado:
#   admin@mercadoshop.com / Admin123*
# ======================================================

INSERT IGNORE INTO TEstadoPedido (cNombreEstado) VALUES
  ('Pendiente'),('Pagado'),('Enviado'),('Entregado'),('Cancelado');

INSERT IGNORE INTO TCategoria (cNombreCategoria, nCategoriaPadreFK, bEstado) VALUES
  ('Tecnología',NULL,TRUE),
  ('Hogar',NULL,TRUE),
  ('Moda',NULL,TRUE),
  ('Salud y Belleza',NULL,TRUE),
  ('Deportes',NULL,TRUE);

INSERT IGNORE INTO TRoles (nRolID, cNombre, cDescripcion) VALUES
  (1,'ADMIN_SUPER','Super-Administrador de la plataforma. Acceso total.'),
  (2,'ADMIN_ASISTENTE','Asistente del Super-Admin. Acceso de lectura y exportación.'),
  (3,'VENDEDOR','Vendedor de tienda. Sin acceso al panel central.');

INSERT IGNORE INTO TAccion (cCodigo, cNombre, cDescripcion) VALUES
  ('CREATE','Crear','Crear nuevos registros'),
  ('READ','Leer','Consultar registros'),
  ('UPDATE','Actualizar','Modificar registros existentes'),
  ('DELETE','Eliminar','Eliminar registros'),
  ('EXPORT','Exportar','Exportar datos a CSV/Excel'),
  ('APPROVE','Aprobar','Aprobar/Rechazar solicitudes');

INSERT IGNORE INTO TModulo (nModuloID, cCodigo, cNombre, cDescripcion, cIcono, nModuloPadreFK, bEstado) VALUES
  (1,'DASHBOARD','Dashboard','Panel principal con KPIs','LayoutDashboard',NULL,TRUE),
  (2,'TIENDAS','Tiendas','Gestión de tiendas y membresías','Store',NULL,TRUE),
  (3,'USUARIOS','Usuarios','Usuarios clientes y administradores','Users',NULL,TRUE),
  (4,'ROLES','Roles','Roles del sistema','UserCog',NULL,TRUE),
  (5,'PERMISOS','Permisos','Permisos granulares RBAC','ShieldCheck',NULL,TRUE),
  (6,'PQRS','PQRS','Peticiones, quejas, reclamos y sugerencias','MessageSquare',NULL,TRUE),
  (7,'MEMBRESIAS','Membresías','Planes y suscripciones de tiendas','CreditCard',NULL,TRUE),
  (8,'CONFIG','Configuración','Parámetros del sistema','Settings',NULL,TRUE);

-- Permisos: producto cartesiano módulo × acción (8 × 6 = 48)
INSERT IGNORE INTO TPermiso (nModuloFK, nAccionFK, cCodigo, cDescripcion)
SELECT m.nModuloID, a.nAccionID,
       CONCAT(m.cCodigo, '.', a.cCodigo) AS cCodigo,
       CONCAT('Permite ', LOWER(a.cNombre), ' en ', LOWER(m.cNombre)) AS cDescripcion
FROM TModulo m CROSS JOIN TAccion a;

-- ADMIN_SUPER → todos los permisos
INSERT IGNORE INTO TRolPermiso (nRolFK, nPermisoFK, bEstado)
SELECT 1, nPermisoID, TRUE FROM TPermiso;

-- ADMIN_ASISTENTE → READ y EXPORT en todos los módulos
INSERT IGNORE INTO TRolPermiso (nRolFK, nPermisoFK, bEstado)
SELECT 2, p.nPermisoID, TRUE
FROM TPermiso p
JOIN TAccion a ON p.nAccionFK = a.nAccionID
WHERE a.cCodigo IN ('READ','EXPORT');

-- Super-Admin (password: Admin123*, hash bcrypt rounds=10)
INSERT IGNORE INTO TUsuarioAdmin
  (nIdUsuario, cNombre, cApellido, cCorreo, cPassword, eEstado)
VALUES
  (1, 'Super', 'Admin', 'admin@mercadoshop.com',
   '$2b$10$5PVFExiQzoMJcxcZj.63Hu4BRiv9c3f/TAiPL1kRQotFHbJkMKho6', 'Activo');

INSERT IGNORE INTO TUsuarioAdminRol (nUsuarioAdminFK, nRolFK, bEstado) VALUES
  (1, 1, TRUE);
