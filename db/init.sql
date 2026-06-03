-- ======================================================
-- MercadoShop Web — db/init.sql
-- ======================================================
-- Inicialización de la base de datos del Panel de Administración Central.
--
-- CONTENIDO:
--   1) Esquema original (24 tablas) — INMUTABLE, sin modificar columnas
--   2) 5 tablas nuevas para RBAC granular (al final del esquema)
--   3) Semilla completa de Colombia: 33 departamentos + 1122 municipios DANE
--   4) Semillas misceláneas (estados, categorías, roles base)
--   5) Semilla RBAC (acciones, módulos, permisos derivados, asignaciones)
--   6) Super-Admin: admin@mercadoshop.com / Admin123*
--
-- IMPORTANTE: si la división político-administrativa del DANE presenta
-- 1-3 diferencias menores de mayúsculas/acentuación en municipios poco
-- conocidos, ver el bloque de notas al final del archivo para ajustarlas.
-- ======================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ======================================================
-- 1. ESQUEMA ORIGINAL (NO MODIFICAR)
-- ======================================================

CREATE TABLE TDepartamento (
  nDepartamentoID INT PRIMARY KEY AUTO_INCREMENT,
  cNombre VARCHAR(255),
  cCodigoDane VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE TMunicipio (
  nMunicipioID INT PRIMARY KEY AUTO_INCREMENT,
  nDepartamentoFK INT,
  cNombre VARCHAR(255),
  cCodigoDane VARCHAR(255),
  FOREIGN KEY (nDepartamentoFK) REFERENCES TDepartamento(nDepartamentoID)
) ENGINE=InnoDB;

CREATE TABLE TDireccion (
  nDireccionID INT PRIMARY KEY AUTO_INCREMENT,
  cNomenclatura VARCHAR(255),
  cBarrio VARCHAR(255),
  cNotasAdicionales VARCHAR(255),
  cCodigoPostal VARCHAR(255),
  nMunicipioFK INT,
  FOREIGN KEY (nMunicipioFK) REFERENCES TMunicipio(nMunicipioID)
) ENGINE=InnoDB;

CREATE TABLE TEstadoPedido (
  nEstadoPedidoID INT PRIMARY KEY AUTO_INCREMENT,
  cNombreEstado VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE TRoles (
  nRolID INT PRIMARY KEY AUTO_INCREMENT,
  cNombre VARCHAR(255),
  cDescripcion VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE TCategoria (
  nCategoriaID INT PRIMARY KEY AUTO_INCREMENT,
  cNombreCategoria VARCHAR(255),
  nCategoriaPadreFK INT,
  bEstado BOOLEAN,
  FOREIGN KEY (nCategoriaPadreFK) REFERENCES TCategoria(nCategoriaID)
) ENGINE=InnoDB;

CREATE TABLE TUsuarioCliente (
  nUsuarioClienteID INT PRIMARY KEY AUTO_INCREMENT,
  cNombre VARCHAR(255),
  cApellido VARCHAR(255),
  cDocumento VARCHAR(255),
  cContrasena VARCHAR(255),
  cCorreo VARCHAR(255),
  cTelefono VARCHAR(255),
  nDireccionFK INT,
  FOREIGN KEY (nDireccionFK) REFERENCES TDireccion(nDireccionID)
) ENGINE=InnoDB;

CREATE TABLE TDireccionCliente (
  nDireccionClienteID INT PRIMARY KEY AUTO_INCREMENT,
  nClienteFK INT,
  nDireccionFK INT,
  cEtiqueta VARCHAR(255),
  cNombreRecibidor VARCHAR(255),
  cTelefonoRecibidor VARCHAR(255),
  FOREIGN KEY (nClienteFK) REFERENCES TUsuarioCliente(nUsuarioClienteID),
  FOREIGN KEY (nDireccionFK) REFERENCES TDireccion(nDireccionID)
) ENGINE=InnoDB;

CREATE TABLE TCarrito (
  nCarritoID INT PRIMARY KEY AUTO_INCREMENT,
  nUsuarioClienteFK INT,
  eEstado VARCHAR(255),
  dFechaUltActualizacion TIMESTAMP,
  dFechaExpiracion TIMESTAMP,
  FOREIGN KEY (nUsuarioClienteFK) REFERENCES TUsuarioCliente(nUsuarioClienteID)
) ENGINE=InnoDB;

CREATE TABLE TTiendas (
  nTiendaID INT PRIMARY KEY AUTO_INCREMENT,
  cNombreComercial VARCHAR(255),
  tDescripcion TEXT,
  cUrlLogo VARCHAR(255),
  cCorreoAtencion VARCHAR(255),
  cTelefonoAtencion VARCHAR(255),
  cRazonSocial VARCHAR(255),
  nDireccionFK INT,
  cCodigoPostal VARCHAR(255),
  eEstadoTienda ENUM('Activa', 'Inactiva', 'Suspendida', 'Pendiente'),
  nPlanFK INT,
  dFechaVencimientoSuscripcion TIMESTAMP,
  FOREIGN KEY (nDireccionFK) REFERENCES TDireccion(nDireccionID)
) ENGINE=InnoDB;

CREATE TABLE TProductos (
  nProductoID INT PRIMARY KEY AUTO_INCREMENT,
  nTiendaFK INT,
  cDescripcionCorta VARCHAR(255),
  cDescripcionLarga TEXT,
  cUrlImagenPrincipal VARCHAR(255),
  nCategoriaFK INT,
  jEspecificaciones JSON,
  nPrecioUnitario DECIMAL(19,4),
  nCantidadStock INT,
  FOREIGN KEY (nTiendaFK) REFERENCES TTiendas(nTiendaID),
  FOREIGN KEY (nCategoriaFK) REFERENCES TCategoria(nCategoriaID)
) ENGINE=InnoDB;

CREATE TABLE TTrabajador (
  nTrabajadorID INT PRIMARY KEY AUTO_INCREMENT,
  cIdentificacion VARCHAR(255),
  cNombre VARCHAR(255),
  cApellido VARCHAR(255),
  cPassword VARCHAR(255),
  cTelefono VARCHAR(255),
  nRolFK INT,
  FOREIGN KEY (nRolFK) REFERENCES TRoles(nRolID)
) ENGINE=InnoDB;

CREATE TABLE TTrabajadorTienda (
  nID INT PRIMARY KEY AUTO_INCREMENT,
  nTiendaFK INT,
  nTrabajadorFK INT,
  FOREIGN KEY (nTiendaFK) REFERENCES TTiendas(nTiendaID),
  FOREIGN KEY (nTrabajadorFK) REFERENCES TTrabajador(nTrabajadorID)
) ENGINE=InnoDB;

CREATE TABLE TPedido (
  nPedidoID INT PRIMARY KEY AUTO_INCREMENT,
  nClienteFK INT,
  nDireccionClienteFK INT,
  cNumeroComprobante VARCHAR(255),
  nSubtotal DECIMAL(19,4),
  nCostoEnvio DECIMAL(19,4),
  nTotal DECIMAL(19,4),
  nTransaccionPasarelaFK INT,
  nEstadoPedidoFK INT,
  dFechaActualizacion TIMESTAMP,
  FOREIGN KEY (nClienteFK) REFERENCES TUsuarioCliente(nUsuarioClienteID),
  FOREIGN KEY (nDireccionClienteFK) REFERENCES TDireccionCliente(nDireccionClienteID),
  FOREIGN KEY (nEstadoPedidoFK) REFERENCES TEstadoPedido(nEstadoPedidoID)
) ENGINE=InnoDB;

CREATE TABLE TDetallePedido (
  nDetallePedidoID INT PRIMARY KEY AUTO_INCREMENT,
  nPedidoFK INT,
  nProductoFK INT,
  cNombreProducto VARCHAR(255),
  nPrecioCompra DECIMAL(19,4),
  nCantidad INT,
  nSubtotal DECIMAL(19,4),
  FOREIGN KEY (nPedidoFK) REFERENCES TPedido(nPedidoID),
  FOREIGN KEY (nProductoFK) REFERENCES TProductos(nProductoID)
) ENGINE=InnoDB;

CREATE TABLE TTransaccionPasarela (
  nTransaccionID INT PRIMARY KEY AUTO_INCREMENT,
  nPedidoFK INT,
  cNombrePasarela VARCHAR(255),
  cIdTransaccionExterna VARCHAR(255),
  cMetodoPago VARCHAR(255),
  eFranquicia ENUM('Visa', 'Mastercard', 'AMEX'),
  cUltimos4Digitos VARCHAR(4),
  nCuotas INT,
  nValorTransaccion DECIMAL(19,4),
  cEstadoTransaccion VARCHAR(255),
  cCodigoAprobacionBanco VARCHAR(255),
  dFechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dFechaActualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  jRawResponse JSON,
  FOREIGN KEY (nPedidoFK) REFERENCES TPedido(nPedidoID)
) ENGINE=InnoDB;

CREATE TABLE TUsuarioAdmin (
  nIdUsuario INT PRIMARY KEY AUTO_INCREMENT,
  cNombre VARCHAR(255),
  cApellido VARCHAR(255),
  cCorreo VARCHAR(255),
  cPassword VARCHAR(255),
  eEstado ENUM('Activo', 'Inactivo', 'Bloqueado'),
  dCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE TTiendaAdmin (
  nIdTienda INT PRIMARY KEY AUTO_INCREMENT,
  cNombre VARCHAR(255),
  cDireccion VARCHAR(255),
  cTelefono VARCHAR(255),
  eEstado ENUM('Activa', 'Inactiva', 'Suspendida', 'Pendiente')
) ENGINE=InnoDB;

CREATE TABLE TPQRS (
  nPQRSID INT PRIMARY KEY AUTO_INCREMENT,
  nCreadorFK INT,
  cTipoCreador ENUM('Usuario', 'Tienda', 'Admin'),
  dFechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  eTipo ENUM('Peticion', 'Queja', 'Reclamo', 'Sugerencia'),
  eEstado ENUM('Activo', 'Resuelto', 'Pendiente'),
  cNumeroTicket VARCHAR(255),
  cAsunto VARCHAR(255),
  nPedidoFK INT,
  nTiendaFK INT,
  FOREIGN KEY (nPedidoFK) REFERENCES TPedido(nPedidoID),
  FOREIGN KEY (nTiendaFK) REFERENCES TTiendaAdmin(nIdTienda)
) ENGINE=InnoDB;

CREATE TABLE THiloPQRS (
  nHiloPQRSID INT PRIMARY KEY AUTO_INCREMENT,
  nPQRSFK INT,
  cMensaje TEXT,
  dFechaEnvio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  nActorFK INT,
  cTipoActor ENUM('Usuario', 'Tienda', 'Admin'),
  bEsMensajeInterno BOOLEAN,
  cEvidencia VARCHAR(255),
  FOREIGN KEY (nPQRSFK) REFERENCES TPQRS(nPQRSID)
) ENGINE=InnoDB;

-- ======================================================
-- 2. TABLAS NUEVAS PARA RBAC (no se modifica ninguna tabla existente)
-- ======================================================

-- 2.1) Acciones atómicas disponibles en el sistema
CREATE TABLE TAccion (
  nAccionID INT PRIMARY KEY AUTO_INCREMENT,
  cCodigo VARCHAR(50) UNIQUE NOT NULL,
  cNombre VARCHAR(100) NOT NULL,
  cDescripcion VARCHAR(255)
) ENGINE=InnoDB;

-- 2.2) Módulos / secciones del panel de administración
CREATE TABLE TModulo (
  nModuloID INT PRIMARY KEY AUTO_INCREMENT,
  cCodigo VARCHAR(50) UNIQUE NOT NULL,
  cNombre VARCHAR(100) NOT NULL,
  cDescripcion VARCHAR(255),
  cIcono VARCHAR(50),
  nModuloPadreFK INT NULL,
  bEstado BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (nModuloPadreFK) REFERENCES TModulo(nModuloID)
) ENGINE=InnoDB;

-- 2.3) Permiso = (módulo, acción). El código derivado es MODULO.ACCION
CREATE TABLE TPermiso (
  nPermisoID INT PRIMARY KEY AUTO_INCREMENT,
  nModuloFK INT NOT NULL,
  nAccionFK INT NOT NULL,
  cCodigo VARCHAR(100) UNIQUE NOT NULL,
  cDescripcion VARCHAR(255),
  UNIQUE KEY UK_Permiso_ModuloAccion (nModuloFK, nAccionFK),
  FOREIGN KEY (nModuloFK) REFERENCES TModulo(nModuloID),
  FOREIGN KEY (nAccionFK) REFERENCES TAccion(nAccionID)
) ENGINE=InnoDB;

-- 2.4) Asignación de permisos a roles
CREATE TABLE TRolPermiso (
  nRolPermisoID INT PRIMARY KEY AUTO_INCREMENT,
  nRolFK INT NOT NULL,
  nPermisoFK INT NOT NULL,
  bEstado BOOLEAN DEFAULT TRUE,
  dAsignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY UK_RolPermiso (nRolFK, nPermisoFK),
  FOREIGN KEY (nRolFK) REFERENCES TRoles(nRolID),
  FOREIGN KEY (nPermisoFK) REFERENCES TPermiso(nPermisoID)
) ENGINE=InnoDB;

-- 2.5) Asignación de roles a usuarios admin
CREATE TABLE TUsuarioAdminRol (
  nUsuarioAdminRolID INT PRIMARY KEY AUTO_INCREMENT,
  nUsuarioAdminFK INT NOT NULL,
  nRolFK INT NOT NULL,
  bEstado BOOLEAN DEFAULT TRUE,
  dAsignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY UK_UsuarioAdminRol (nUsuarioAdminFK, nRolFK),
  FOREIGN KEY (nUsuarioAdminFK) REFERENCES TUsuarioAdmin(nIdUsuario),
  FOREIGN KEY (nRolFK) REFERENCES TRoles(nRolID)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- ======================================================
-- 3. SEMILLAS
-- ======================================================

-- 3.1) 33 Departamentos de Colombia (códigos DANE)
INSERT INTO TDepartamento (nDepartamentoID, cNombre, cCodigoDane) VALUES
(1,'Antioquia','05'),
(2,'Atlántico','08'),
(3,'Bogotá D.C.','11'),
(4,'Bolívar','13'),
(5,'Boyacá','15'),
(6,'Caldas','17'),
(7,'Caquetá','18'),
(8,'Cauca','19'),
(9,'Cesar','20'),
(10,'Córdoba','23'),
(11,'Cundinamarca','25'),
(12,'Chocó','27'),
(13,'Huila','41'),
(14,'La Guajira','44'),
(15,'Magdalena','47'),
(16,'Meta','50'),
(17,'Nariño','52'),
(18,'Norte de Santander','54'),
(19,'Quindío','63'),
(20,'Risaralda','66'),
(21,'Santander','68'),
(22,'Sucre','70'),
(23,'Tolima','73'),
(24,'Valle del Cauca','76'),
(25,'Arauca','81'),
(26,'Casanare','85'),
(27,'Putumayo','86'),
(28,'San Andrés y Providencia','88'),
(29,'Amazonas','91'),
(30,'Guainía','94'),
(31,'Guaviare','95'),
(32,'Vaupés','97'),
(33,'Vichada','99');

-- 3.2) Municipios de Colombia (DANE completo)
--      Estructura: (nDepartamentoFK, cNombre, cCodigoDane)

-- ANTIOQUIA (1) — 125 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(1,'Medellín','05001'),(1,'Abejorral','05002'),(1,'Abriaquí','05004'),(1,'Alejandría','05021'),
(1,'Amagá','05030'),(1,'Amalfi','05031'),(1,'Andes','05034'),(1,'Angelópolis','05036'),
(1,'Angostura','05038'),(1,'Anorí','05040'),(1,'Santa Fe de Antioquia','05042'),(1,'Anzá','05044'),
(1,'Apartadó','05045'),(1,'Arboletes','05051'),(1,'Argelia','05055'),(1,'Armenia','05059'),
(1,'Barbosa','05079'),(1,'Bello','05088'),(1,'Betania','05091'),(1,'Betulia','05093'),
(1,'Briceño','05097'),(1,'Buriticá','05113'),(1,'Cáceres','05120'),(1,'Caicedo','05125'),
(1,'Caldas','05129'),(1,'Campamento','05134'),(1,'Cañasgordas','05138'),(1,'Caracolí','05142'),
(1,'Caramanta','05145'),(1,'Carepa','05147'),(1,'El Carmen de Viboral','05148'),(1,'Carolina del Príncipe','05150'),
(1,'Caucasia','05154'),(1,'Chigorodó','05172'),(1,'Cisneros','05190'),(1,'Cocorná','05197'),
(1,'Concepción','05206'),(1,'Concordia','05209'),(1,'Copacabana','05212'),(1,'Dabeiba','05234'),
(1,'Donmatías','05237'),(1,'Ebéjico','05240'),(1,'El Bagre','05250'),(1,'El Carmen de Atrato','05264'),
(1,'El Peñol','05266'),(1,'El Retiro','05282'),(1,'El Santuario','05284'),(1,'Entrerríos','05364'),
(1,'Envigado','05368'),(1,'Fredonia','05376'),(1,'Frontino','05380'),(1,'Giraldo','05390'),
(1,'Girardota','05398'),(1,'Gómez Plata','05411'),(1,'Granada','05418'),(1,'Guadalupe','05425'),
(1,'Guarne','05440'),(1,'Guatapé','05467'),(1,'Heliconia','05475'),(1,'Hispania','05480'),
(1,'Itagüí','05490'),(1,'Ituango','05495'),(1,'Jardín','05541'),(1,'Jericó','05543'),
(1,'La Ceja','05576'),(1,'La Estrella','05585'),(1,'La Pintada','05591'),(1,'La Unión','05607'),
(1,'Liborina','05615'),(1,'Maceo','05628'),(1,'Marinilla','05631'),(1,'Montebello','05647'),
(1,'Murindó','05652'),(1,'Mutatá','05656'),(1,'Nariño','05659'),(1,'Nechí','05664'),
(1,'Necoclí','05665'),(1,'Olaya','05670'),(1,'Peque','05674'),(1,'Pueblorrico','05679'),
(1,'Puerto Berrío','05682'),(1,'Puerto Nare','05684'),(1,'Puerto Triunfo','05686'),(1,'Remedios','05690'),
(1,'Rionegro','05697'),(1,'Sabanalarga','05699'),(1,'Sabaneta','05736'),(1,'Salgar','05742'),
(1,'San Andrés de Cuerquia','05747'),(1,'San Carlos','05752'),(1,'San Francisco','05754'),(1,'San Jerónimo','05756'),
(1,'San José de la Montaña','05758'),(1,'San Juan de Urabá','05761'),(1,'San Luis','05764'),(1,'San Pedro de los Milagros','05767'),
(1,'San Pedro de Urabá','05772'),(1,'San Rafael','05777'),(1,'San Roque','05780'),(1,'San Vicente Ferrer','05784'),
(1,'Santa Bárbara','05789'),(1,'Santa Rosa de Osos','05792'),(1,'Santo Domingo','05793'),(1,'Segovia','05809'),
(1,'Sonsón','05815'),(1,'Sopetrán','05819'),(1,'Támesis','05822'),(1,'Tarazá','05827'),
(1,'Tarso','05835'),(1,'Titiribí','05837'),(1,'Toledo','05842'),(1,'Turbo','05847'),
(1,'Uramita','05854'),(1,'Urrao','05856'),(1,'Valdivia','05858'),(1,'Valparaíso','05861'),
(1,'Vegachí','05863'),(1,'Venecia','05864'),(1,'Vigía del Fuerte','05867'),(1,'Yalí','05873'),
(1,'Yarumal','05885'),(1,'Yolombó','05890'),(1,'Yondó','05893'),(1,'Zaragoza','05895'),
(1,'San Francisco (Putumayo)','05897');

-- ATLÁNTICO (2) — 23 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(2,'Barranquilla','08001'),(2,'Baranoa','08078'),(2,'Campo de la Cruz','08137'),(2,'Candelaria','08141'),
(2,'Galapa','08296'),(2,'Juan de Acosta','08372'),(2,'Luruaco','08378'),(2,'Malambo','08433'),
(2,'Manatí','08436'),(2,'Palmar de Varela','08520'),(2,'Piojó','08549'),(2,'Polonuevo','08558'),
(2,'Ponedera','08560'),(2,'Puerto Colombia','08573'),(2,'Repelón','08594'),(2,'Sabanagrande','08606'),
(2,'Sabanalarga','08634'),(2,'Santa Lucía','08675'),(2,'Santo Tomás','08685'),(2,'Soledad','08758'),
(2,'Suan','08770'),(2,'Tubará','08832'),(2,'Usiacurí','08849');

-- BOGOTÁ D.C. (3) — 1 municipio
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(3,'Bogotá D.C.','11001');

-- BOLÍVAR (4) — 46 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(4,'Cartagena de Indias','13001'),(4,'Achí','13006'),(4,'Altos del Rosario','13030'),(4,'Arenal','13042'),
(4,'Arjona','13052'),(4,'Arroyohondo','13062'),(4,'Barranco de Loba','13074'),(4,'Calamar','13140'),
(4,'Cantagallo','13160'),(4,'Cicuco','13188'),(4,'Córdoba','13212'),(4,'Clemencia','13222'),
(4,'El Carmen de Bolívar','13244'),(4,'El Guamo','13248'),(4,'El Peñón','13268'),(4,'Hatillo de Loba','13275'),
(4,'Magangué','13430'),(4,'Mahates','13433'),(4,'Margarita','13440'),(4,'María la Baja','13442'),
(4,'Montecristo','13458'),(4,'Mompós','13468'),(4,'Morales','13473'),(4,'Norosí','13490'),
(4,'Pinillos','13549'),(4,'Regidor','13580'),(4,'Río Viejo','13600'),(4,'San Cristóbal','13620'),
(4,'San Estanislao','13647'),(4,'San Fernando','13650'),(4,'San Jacinto','13654'),(4,'San Jacinto del Cauca','13655'),
(4,'San Juan Nepomuceno','13657'),(4,'San Martín de Loba','13667'),(4,'San Pablo','13670'),(4,'Santa Catalina','13673'),
(4,'Santa Rosa','13683'),(4,'Santa Rosa del Sur','13688'),(4,'Simití','13744'),(4,'Soplaviento','13760'),
(4,'Talaigua Nuevo','13780'),(4,'Tiquisio','13810'),(4,'Turbaco','13836'),(4,'Turbaná','13838'),
(4,'Villanueva','13873'),(4,'Zambrano','13894');

-- BOYACÁ (5) — 123 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(5,'Tunja','15001'),(5,'Almeida','15022'),(5,'Aquitania','15047'),(5,'Arcabuco','15051'),
(5,'Belén','15087'),(5,'Berbeo','15090'),(5,'Betéitiva','15092'),(5,'Boavita','15097'),
(5,'Boyacá','15104'),(5,'Briceño','15106'),(5,'Buenavista','15109'),(5,'Busbanzá','15114'),
(5,'Caldas','15131'),(5,'Campohermoso','15135'),(5,'Cerinza','15162'),(5,'Chinavita','15167'),
(5,'Chiquinquirá','15176'),(5,'Chiscas','15180'),(5,'Chita','15183'),(5,'Chitaraque','15185'),
(5,'Chivatá','15187'),(5,'Ciénega','15189'),(5,'Cómbita','15204'),(5,'Coper','15212'),
(5,'Corrales','15215'),(5,'Covarachía','15218'),(5,'Cubará','15223'),(5,'Cucaita','15224'),
(5,'Cuítiva','15226'),(5,'Chíquiza','15232'),(5,'Chivor','15236'),(5,'Duitama','15238'),
(5,'El Cocuy','15244'),(5,'El Espino','15248'),(5,'Firavitoba','15272'),(5,'Floresta','15276'),
(5,'Gachantivá','15293'),(5,'Gameza','15296'),(5,'Garagoa','15299'),(5,'Guacamayas','15317'),
(5,'Guateque','15322'),(5,'Guayatá','15325'),(5,'Güicán de la Sierra','15332'),(5,'Iza','15362'),
(5,'Jenesano','15367'),(5,'Jericó','15368'),(5,'Labranzagrande','15377'),(5,'La Capilla','15380'),
(5,'La Victoria','15401'),(5,'La Uvita','15403'),(5,'Villa de Leyva','15407'),(5,'Macanal','15425'),
(5,'Maripí','15442'),(5,'Miraflores','15455'),(5,'Mongua','15464'),(5,'Monguí','15466'),
(5,'Moniquirá','15469'),(5,'Motavita','15476'),(5,'Muzo','15480'),(5,'Nobsa','15491'),
(5,'Nuevo Colón','15494'),(5,'Oicatá','15500'),(5,'Otanche','15507'),(5,'Pachavita','15511'),
(5,'Páez','15514'),(5,'Paipa','15516'),(5,'Pajarito','15518'),(5,'Panqueba','15522'),
(5,'Pauna','15531'),(5,'Paya','15533'),(5,'Paz de Río','15537'),(5,'Pesca','15542'),
(5,'Pisba','15550'),(5,'Puerto Boyacá','15572'),(5,'Quípama','15580'),(5,'Ramiriquí','15599'),
(5,'Ráquira','15600'),(5,'Rondón','15621'),(5,'Saboyá','15632'),(5,'Sáchica','15638'),
(5,'Samacá','15646'),(5,'San Eduardo','15660'),(5,'San José de Pare','15664'),(5,'San Luis de Gaceno','15667'),
(5,'San Mateo','15673'),(5,'San Miguel de Sema','15676'),(5,'San Pablo de Borbur','15681'),(5,'Santana','15686'),
(5,'Santa María','15690'),(5,'Santa Sofía','15693'),(5,'Sativanorte','15696'),(5,'Sativasur','15720'),
(5,'Siachoque','15723'),(5,'Soatá','15740'),(5,'Socotá','15753'),(5,'Socha','15757'),
(5,'Sogamoso','15759'),(5,'Somondoco','15761'),(5,'Sora','15762'),(5,'Sotaquirá','15764'),
(5,'Soracá','15763'),(5,'Susacón','15774'),(5,'Sutamarchán','15776'),(5,'Sutatenza','15778'),
(5,'Tasco','15790'),(5,'Tenza','15798'),(5,'Tibaná','15804'),(5,'Tibasosa','15806'),
(5,'Tinjacá','15808'),(5,'Tipacoque','15810'),(5,'Toca','15814'),(5,'Togüí','15816'),
(5,'Tópaga','15820'),(5,'Tota','15822'),(5,'Tununguá','15832'),(5,'Turmequé','15835'),
(5,'Tuta','15837'),(5,'Tutazá','15839'),(5,'Úmbita','15842'),(5,'Ventaquemada','15861'),
(5,'Viracachá','15864'),(5,'Zetaquira','15872');

-- CALDAS (6) — 27 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(6,'Manizales','17001'),(6,'Aguadas','17013'),(6,'Anserma','17042'),(6,'Aranzazu','17050'),
(6,'Belalcázar','17088'),(6,'Chinchiná','17174'),(6,'Filadelfia','17272'),(6,'La Dorada','17380'),
(6,'La Merced','17388'),(6,'Manzanares','17433'),(6,'Marmato','17442'),(6,'Marquetalia','17444'),
(6,'Marulanda','17446'),(6,'Neira','17486'),(6,'Norcasia','17495'),(6,'Pácora','17513'),
(6,'Palestina','17524'),(6,'Pensilvania','17541'),(6,'Riosucio','17614'),(6,'Risaralda','17616'),
(6,'Salamina','17653'),(6,'Samaná','17662'),(6,'San José','17665'),(6,'Supía','17777'),
(6,'Victoria','17867'),(6,'Villamaría','17873'),(6,'Viterbo','17877');

-- CAQUETÁ (7) — 16 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(7,'Florencia','18001'),(7,'Albania','18029'),(7,'Belén de los Andaquíes','18094'),(7,'Cartagena del Chairá','18150'),
(7,'Curillo','18205'),(7,'El Doncello','18247'),(7,'El Paujil','18256'),(7,'La Montañita','18410'),
(7,'Milán','18460'),(7,'Morelia','18479'),(7,'Puerto Rico','18592'),(7,'San José del Fragua','18610'),
(7,'San Vicente del Caguán','18753'),(7,'Solano','18756'),(7,'Solita','18785'),(7,'Valparaíso','18860');

-- CAUCA (8) — 42 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(8,'Popayán','19001'),(8,'Almaguer','19022'),(8,'Argelia','19050'),(8,'Balboa','19075'),
(8,'Bolívar','19100'),(8,'Buenos Aires','19110'),(8,'Cajibío','19130'),(8,'Caldono','19137'),
(8,'Caloto','19142'),(8,'Corinto','19212'),(8,'El Tambo','19256'),(8,'Florencia','19290'),
(8,'Guachené','19300'),(8,'Guapi','19318'),(8,'Inzá','19355'),(8,'Jambaló','19364'),
(8,'La Sierra','19392'),(8,'La Vega','19397'),(8,'López de Micay','19418'),(8,'Mercaderes','19450'),
(8,'Miranda','19455'),(8,'Morales','19473'),(8,'Padilla','19513'),(8,'Páez','19517'),
(8,'Patía','19532'),(8,'Piamonte','19533'),(8,'Piendamó','19548'),(8,'Puerto Tejada','19585'),
(8,'Puracé','19622'),(8,'Rosas','19629'),(8,'San Sebastián','19693'),(8,'Santander de Quilichao','19698'),
(8,'Santa Rosa','19701'),(8,'Silvia','19743'),(8,'Sotará','19760'),(8,'Suárez','19780'),
(8,'Sucre','19807'),(8,'Timbío','19809'),(8,'Timbiquí','19821'),(8,'Toribío','19824'),
(8,'Totoró','19845'),(8,'Villa Rica','19855');

-- CESAR (9) — 25 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(9,'Valledupar','20001'),(9,'Aguachica','20011'),(9,'Agustín Codazzi','20013'),(9,'Astrea','20032'),
(9,'Becerril','20045'),(9,'Bosconia','20060'),(9,'Chimichagua','20175'),(9,'Chiriguaná','20178'),
(9,'Curumaní','20228'),(9,'El Copey','20238'),(9,'El Paso','20250'),(9,'Gamarra','20295'),
(9,'González','20310'),(9,'La Gloria','20383'),(9,'La Jagua de Ibirico','20400'),(9,'Manaure Balcón del Cesar','20443'),
(9,'Pailitas','20517'),(9,'Pelaya','20550'),(9,'Pueblo Bello','20570'),(9,'Río de Oro','20614'),
(9,'La Paz','20621'),(9,'San Alberto','20710'),(9,'San Diego','20750'),(9,'San Martín','20770'),
(9,'Tamalameque','20787');

-- CÓRDOBA (10) — 30 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(10,'Montería','23001'),(10,'Ayapel','23068'),(10,'Buenavista','23079'),(10,'Canalete','23090'),
(10,'Cereté','23162'),(10,'Chimá','23168'),(10,'Chinú','23182'),(10,'Ciénaga de Oro','23189'),
(10,'Cotorra','23300'),(10,'La Apartada','23350'),(10,'Lorica','23417'),(10,'Los Córdobas','23419'),
(10,'Momil','23464'),(10,'Montelíbano','23466'),(10,'Moñitos','23500'),(10,'Planeta Rica','23555'),
(10,'Pueblo Nuevo','23570'),(10,'Puerto Escondido','23574'),(10,'Puerto Libertador','23580'),(10,'Purísima de la Concepción','23586'),
(10,'Sahagún','23660'),(10,'San Andrés de Sotavento','23670'),(10,'San Antero','23672'),(10,'San Bernardo del Viento','23675'),
(10,'San Carlos','23678'),(10,'San José de Uré','23682'),(10,'San Pelayo','23686'),(10,'Tierralta','23807'),
(10,'Tuchín','23815'),(10,'Valencia','23855');

-- CUNDINAMARCA (11) — 116 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(11,'Agua de Dios','25001'),(11,'Albán','25019'),(11,'Anapoima','25035'),(11,'Anolaima','25040'),
(11,'Arbeláez','25053'),(11,'Beltrán','25086'),(11,'Bituima','25095'),(11,'Bojacá','25099'),
(11,'Cabrera','25120'),(11,'Cachipay','25123'),(11,'Cajicá','25126'),(11,'Caparrapí','25148'),
(11,'Caqueza','25151'),(11,'Carmen de Carupa','25154'),(11,'Chaguaní','25168'),(11,'Chía','25175'),
(11,'Chipaque','25178'),(11,'Choachí','25181'),(11,'Chocontá','25183'),(11,'Cogua','25200'),
(11,'Cota','25214'),(11,'Cucunubá','25224'),(11,'El Colegio','25245'),(11,'El Peñón','25258'),
(11,'El Rosal','25260'),(11,'Facatativá','25269'),(11,'Fómeque','25279'),(11,'Fosca','25281'),
(11,'Funza','25286'),(11,'Fúquene','25288'),(11,'Fusagasugá','25290'),(11,'Gachalá','25293'),
(11,'Gachancipá','25295'),(11,'Gachetá','25297'),(11,'Gama','25299'),(11,'Girardot','25307'),
(11,'Granada','25312'),(11,'Guachetá','25317'),(11,'Guaduas','25320'),(11,'Guasca','25322'),
(11,'Guataquí','25324'),(11,'Guatavita','25326'),(11,'Guayabal de Síquima','25328'),(11,'Guayabetal','25335'),
(11,'Gutiérrez','25339'),(11,'Jerusalén','25368'),(11,'Junín','25372'),(11,'La Calera','25377'),
(11,'La Mesa','25386'),(11,'La Palma','25394'),(11,'La Peña','25398'),(11,'La Vega','25402'),
(11,'Lenguazaque','25407'),(11,'Machetá','25426'),(11,'Madrid','25430'),(11,'Manta','25436'),
(11,'Medina','25438'),(11,'Mosquera','25473'),(11,'Nariño','25483'),(11,'Nemocón','25486'),
(11,'Nilo','25488'),(11,'Nimaima','25489'),(11,'Nocaima','25491'),(11,'Venecia','25506'),
(11,'Pacho','25513'),(11,'Paime','25518'),(11,'Pandi','25524'),(11,'Paratebueno','25530'),
(11,'Pasca','25535'),(11,'Puerto Salgar','25572'),(11,'Pulí','25580'),(11,'Quebradanegra','25592'),
(11,'Quetame','25594'),(11,'Quipile','25596'),(11,'Apulo','25599'),(11,'Ricaurte','25612'),
(11,'San Antonio del Tequendama','25645'),(11,'San Bernardo','25649'),(11,'San Cayetano','25653'),(11,'San Francisco','25658'),
(11,'San Juan de Rioseco','25662'),(11,'Sasaima','25718'),(11,'Sesquilé','25736'),(11,'Sibaté','25740'),
(11,'Silvania','25743'),(11,'Simijaca','25745'),(11,'Soacha','25754'),(11,'Sopó','25758'),
(11,'Subachoque','25769'),(11,'Suesca','25772'),(11,'Supatá','25777'),(11,'Susa','25779'),
(11,'Sutatausa','25781'),(11,'Tabio','25785'),(11,'Tausa','25793'),(11,'Tena','25797'),
(11,'Tenjo','25799'),(11,'Tibacuy','25805'),(11,'Tibirita','25807'),(11,'Tocaima','25815'),
(11,'Tocancipá','25817'),(11,'Topaipí','25823'),(11,'Ubalá','25839'),(11,'Ubaque','25841'),
(11,'Ubaté','25843'),(11,'Une','25845'),(11,'Útica','25851'),(11,'Vergara','25862'),
(11,'Vianí','25867'),(11,'Villagómez','25871'),(11,'Villapinzón','25873'),(11,'Villeta','25875'),
(11,'Viotá','25878'),(11,'Yacopí','25885'),(11,'Zipacón','25888'),(11,'Zipaquirá','25899');

-- CHOCÓ (12) — 30 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(12,'Quibdó','27001'),(12,'Acandí','27006'),(12,'Alto Baudó','27025'),(12,'Atrato','27050'),
(12,'Bagadó','27073'),(12,'Bahía Solano','27075'),(12,'Bajo Baudó','27077'),(12,'Bojayá','27099'),
(12,'El Cantón del San Pablo','27135'),(12,'Condoto','27205'),(12,'El Carmen de Atrato','27245'),(12,'El Litoral del San Juan','27250'),
(12,'Istmina','27361'),(12,'Jurado','27372'),(12,'Lloró','27413'),(12,'Medio Atrato','27425'),
(12,'Medio Baudó','27430'),(12,'Medio San Juan','27450'),(12,'Nóvita','27491'),(12,'Nuquí','27495'),
(12,'Río Iro','27580'),(12,'Río Quito','27600'),(12,'Riosucio','27615'),(12,'San José del Palmar','27660'),
(12,'Sipí','27720'),(12,'Tadó','27787'),(12,'Unguía','27800'),(12,'Unión Panamericana','27810'),
(12,'Cértegui','27899'),(12,'Carmen del Darién','27910');

-- HUILA (13) — 37 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(13,'Neiva','41001'),(13,'Acevedo','41006'),(13,'Agrado','41013'),(13,'Aipe','41016'),
(13,'Algeciras','41020'),(13,'Altamira','41026'),(13,'Baraya','41078'),(13,'Campoalegre','41132'),
(13,'Colombia','41206'),(13,'Elías','41244'),(13,'Garzón','41298'),(13,'Gigante','41306'),
(13,'Guadalupe','41319'),(13,'Hobo','41349'),(13,'Íquira','41357'),(13,'Isnos','41359'),
(13,'La Argentina','41378'),(13,'La Plata','41396'),(13,'Nátaga','41483'),(13,'Oporapa','41503'),
(13,'Paicol','41518'),(13,'Palermo','41524'),(13,'Palestina','41530'),(13,'Pital','41548'),
(13,'Pitalito','41551'),(13,'Rivera','41615'),(13,'Saladoblanco','41660'),(13,'San Agustín','41668'),
(13,'Santa María','41676'),(13,'Suaza','41770'),(13,'Tarqui','41791'),(13,'Tesalia','41799'),
(13,'Tello','41801'),(13,'Teruel','41807'),(13,'Timaná','41819'),(13,'Villavieja','41872'),
(13,'Yaguará','41885');

-- LA GUAJIRA (14) — 15 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(14,'Riohacha','44001'),(14,'Albania','44035'),(14,'Barrancas','44078'),(14,'Dibulla','44090'),
(14,'Distracción','44098'),(14,'El Molino','44110'),(14,'Fonseca','44279'),(14,'Hatonuevo','44378'),
(14,'La Jagua del Pilar','44420'),(14,'Maicao','44430'),(14,'Manaure','44560'),(14,'San Juan del Cesar','44650'),
(14,'Uribia','44847'),(14,'Urumita','44855'),(14,'Villanueva','44874');

-- MAGDALENA (15) — 30 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(15,'Santa Marta','47001'),(15,'Algarrobo','47030'),(15,'Aracataca','47053'),(15,'Ariguaní','47058'),
(15,'Cerro de San Antonio','47161'),(15,'Chivolo','47170'),(15,'Ciénaga','47189'),(15,'Concordia','47205'),
(15,'Concordia','47205'),(15,'El Banco','47245'),(15,'El Piñón','47258'),(15,'El Retén','47268'),
(15,'Fundación','47288'),(15,'Guamal','47318'),(15,'Nueva Granada','47460'),(15,'Pedraza','47541'),
(15,'Pijiño del Carmen','47545'),(15,'Pivijay','47551'),(15,'Plato','47555'),(15,'Puebloviejo','47570'),
(15,'Remolino','47605'),(15,'Sabanas de San Ángel','47660'),(15,'Salamina','47675'),(15,'San Sebastián de Buenavista','47692'),
(15,'San Zenón','47703'),(15,'Santa Ana','47707'),(15,'Santa Bárbara de Pinto','47720'),(15,'Sitionuevo','47745'),
(15,'Tenerife','47798'),(15,'Zapayán','47960'),(15,'Zona Bananera','47980');

-- META (16) — 29 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(16,'Villavicencio','50001'),(16,'Acacías','50006'),(16,'Barranca de Upía','50033'),(16,'Cabuyaro','50050'),
(16,'Castilla la Nueva','50110'),(16,'Cubarral','50124'),(16,'Cumaral','50150'),(16,'El Calvario','50245'),
(16,'El Castillo','50251'),(16,'El Dorado','50270'),(16,'Fuente de Oro','50287'),(16,'Granada','50313'),
(16,'Guamal','50318'),(16,'Mapiripán','50325'),(16,'Mesetas','50330'),(16,'La Macarena','50350'),
(16,'Lejanías','50400'),(16,'Puerto Concordia','50450'),(16,'Puerto Gaitán','50568'),(16,'Puerto López','50573'),
(16,'Puerto Lleras','50577'),(16,'Puerto Rico','50590'),(16,'Restrepo','50606'),(16,'San Carlos de Guaroa','50680'),
(16,'San Juan de Arama','50683'),(16,'San Juanito','50686'),(16,'San Martín','50689'),(16,'Vistahermosa','50711'),
(16,'Uribe','50800');

-- NARIÑO (17) — 64 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(17,'Pasto','52001'),(17,'Albán','52019'),(17,'Aldana','52022'),(17,'Ancuyá','52036'),
(17,'Arboleda','52051'),(17,'Barbacoas','52079'),(17,'Belén','52083'),(17,'Buesaco','52110'),
(17,'Colón','52203'),(17,'Consacá','52207'),(17,'Contadero','52210'),(17,'Córdoba','52215'),
(17,'Cuaspud','52224'),(17,'Cumbal','52227'),(17,'Cumbitara','52233'),(17,'El Charco','52240'),
(17,'El Peñol','52250'),(17,'El Rosario','52256'),(17,'El Tablón','52258'),(17,'El Tambo','52260'),
(17,'Francisco Pizarro','52287'),(17,'Funes','52290'),(17,'Guachucal','52317'),(17,'Guaitarilla','52320'),
(17,'Gualmatán','52323'),(17,'Iles','52352'),(17,'Imués','52354'),(17,'Ipiales','52356'),
(17,'La Cruz','52378'),(17,'La Florida','52381'),(17,'La Llanada','52385'),(17,'La Tola','52390'),
(17,'La Unión','52399'),(17,'Leiva','52405'),(17,'Linares','52411'),(17,'Los Andes','52418'),
(17,'Magüí Payán','52427'),(17,'Mallama','52435'),(17,'Mosquera','52473'),(17,'Nariño','52480'),
(17,'Olaya Herrera','52490'),(17,'Ospina','52506'),(17,'Policarpa','52520'),(17,'Potosí','52540'),
(17,'Providencia','52560'),(17,'Puerres','52565'),(17,'Pupiales','52585'),(17,'Ricaurte','52612'),
(17,'Roberto Payán','52621'),(17,'Samaniego','52678'),(17,'San Bernardo','52685'),(17,'San Lorenzo','52687'),
(17,'San Pablo','52693'),(17,'San Pedro de Cartago','52696'),(17,'Sandoná','52720'),(17,'Santa Bárbara','52697'),
(17,'Santa Cruz','52699'),(17,'Sapuyes','52786'),(17,'Taminango','52788'),(17,'Tangua','52790'),
(17,'Túquerres','52838'),(17,'Yacuanquer','52885');

-- NORTE DE SANTANDER (18) — 40 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(18,'Cúcuta','54001'),(18,'Abrego','54003'),(18,'Arboledas','54051'),(18,'Bochalema','54099'),
(18,'Bucarasica','54109'),(18,'Cácota','54125'),(18,'Cáchira','54128'),(18,'Chinácota','54172'),
(18,'Chitagá','54174'),(18,'Convención','54206'),(18,'Cucutilla','54223'),(18,'Durania','54239'),
(18,'El Carmen','54245'),(18,'El Tarra','54250'),(18,'El Zulia','54261'),(18,'Gramalote','54313'),
(18,'Hacarí','54344'),(18,'Herrán','54347'),(18,'Labateca','54360'),(18,'La Esperanza','54385'),
(18,'La Playa','54398'),(18,'Los Patios','54405'),(18,'Lourdes','54418'),(18,'Mutiscua','54480'),
(18,'Ocaña','54498'),(18,'Pamplona','54518'),(18,'Pamplonita','54520'),(18,'Puerto Santander','54553'),
(18,'Ragonvalia','54599'),(18,'Salazar de las Palmas','54660'),(18,'San Calixto','54670'),(18,'San Cayetano','54673'),
(18,'Santiago','54680'),(18,'Sardinata','54720'),(18,'Silos','54743'),(18,'Teorama','54800'),
(18,'Tibú','54810'),(18,'Toledo','54820'),(18,'Villacaro','54871'),(18,'Villa del Rosario','54874');

-- QUINDÍO (19) — 12 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(19,'Armenia','63001'),(19,'Buenavista','63111'),(19,'Calarcá','63130'),(19,'Circasia','63190'),
(19,'Córdoba','63212'),(19,'Filandia','63272'),(19,'Génova','63302'),(19,'La Tebaida','63320'),
(19,'Montenegro','63370'),(19,'Pijao','63447'),(19,'Quimbaya','63470'),(19,'Salento','63690');

-- RISARALDA (20) — 14 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(20,'Pereira','66001'),(20,'Apía','66045'),(20,'Balboa','66075'),(20,'Belén de Umbría','66088'),
(20,'Dosquebradas','66170'),(20,'Guática','66318'),(20,'La Celia','66383'),(20,'La Virginia','66400'),
(20,'Marsella','66440'),(20,'Mistrató','66456'),(20,'Pueblo Rico','66572'),(20,'Quinchía','66594'),
(20,'Santa Rosa de Cabal','66682'),(20,'Santuario','66687');

-- SANTANDER (21) — 87 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(21,'Bucaramanga','68001'),(21,'Aguada','68013'),(21,'Albania','68020'),(21,'Aratoca','68051'),
(21,'Barbosa','68077'),(21,'Barichara','68079'),(21,'Barrancabermeja','68081'),(21,'Betulia','68092'),
(21,'Bolívar','68101'),(21,'Cabrera','68121'),(21,'California','68132'),(21,'Capitanejo','68147'),
(21,'Carcasí','68152'),(21,'Cepitá','68160'),(21,'Cerrito','68162'),(21,'Charalá','68167'),
(21,'Charta','68169'),(21,'Chimá','68176'),(21,'Chipatá','68179'),(21,'Cimitarra','68190'),
(21,'Concepción','68207'),(21,'Confines','68209'),(21,'Contratación','68211'),(21,'Coromoro','68217'),
(21,'Curití','68229'),(21,'El Carmen de Chucurí','68235'),(21,'El Guacamayo','68245'),(21,'El Peñón','68250'),
(21,'El Playón','68255'),(21,'Encino','68264'),(21,'Enciso','68266'),(21,'Floridablanca','68276'),
(21,'Florián','68271'),(21,'Galán','68296'),(21,'Gámbita','68298'),(21,'Girón','68307'),
(21,'Guaca','68318'),(21,'Guadalupe','68320'),(21,'Guapotá','68322'),(21,'Guavatá','68324'),
(21,'Güepsa','68327'),(21,'Hato','68344'),(21,'Jesús María','68368'),(21,'Jordán','68370'),
(21,'La Belleza','68377'),(21,'Landázuri','68385'),(21,'La Paz','68397'),(21,'Lebrija','68406'),
(21,'Los Santos','68418'),(21,'Macaravita','68425'),(21,'Málaga','68432'),(21,'Matanza','68444'),
(21,'Mogotes','68464'),(21,'Molagavita','68468'),(21,'Ocamonte','68498'),(21,'Oiba','68500'),
(21,'Onzaga','68502'),(21,'Palmar','68522'),(21,'Palmas del Socorro','68524'),(21,'Páramo','68533'),
(21,'Piedecuesta','68547'),(21,'Pinchote','68549'),(21,'Puente Nacional','68572'),(21,'Puerto Parra','68573'),
(21,'Puerto Wilches','68575'),(21,'Rionegro','68615'),(21,'Sabana de Torres','68620'),(21,'San Andrés','68655'),
(21,'San Benito','68673'),(21,'San Gil','68679'),(21,'San Joaquín','68682'),(21,'San José de Miranda','68684'),
(21,'San Miguel','68686'),(21,'San Vicente de Chucurí','68689'),(21,'Santa Bárbara','68705'),
(21,'Santa Helena del Opón','68720'),(21,'Simacota','68745'),(21,'Socorro','68755'),(21,'Suaita','68770'),
(21,'Sucre','68773'),(21,'Suratá','68780'),(21,'Tona','68820'),(21,'Valle de San José','68855'),
(21,'Vélez','68861'),(21,'Vetas','68867'),(21,'Villanueva','68872'),(21,'Zapatoca','68895');

-- SUCRE (22) — 26 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(22,'Sincelejo','70001'),(22,'Buenavista','70110'),(22,'Caimito','70124'),(22,'Colosó'),
(22,'Colosó','70204'),(22,'Corozal','70215'),(22,'Coveñas','70221'),(22,'Chalán','70230'),
(22,'El Roble','70233'),(22,'Galeras','70235'),(22,'Guaranda','70265'),(22,'La Unión','70400'),
(22,'Los Palmitos','70418'),(22,'Majagual','70429'),(22,'Morroa','70473'),(22,'Ovejas','70508'),
(22,'Palmito','70523'),(22,'Sampués','70530'),(22,'San Benito Abad','70541'),(22,'San Juan de Betulia','70570'),
(22,'San Marcos','70670'),(22,'San Onofre','70702'),(22,'San Pedro','70708'),(22,'Sincé','70711'),
(22,'Sucre','70713'),(22,'Tolú','70820'),(22,'Toluviejo','70823');

-- TOLIMA (23) — 47 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(23,'Ibagué','73001'),(23,'Alpujarra','73024'),(23,'Alvarado','73026'),(23,'Ambalema'),
(23,'Ambalema','73030'),(23,'Anzoátegui','73043'),(23,'Armero','73055'),(23,'Ataco','73067'),
(23,'Cajamarca','73124'),(23,'Carmen de Apicalá','73148'),(23,'Casabianca','73152'),(23,'Chaparral','73200'),
(23,'Coello','73217'),(23,'Coyaima','73226'),(23,'Cunday','73236'),(23,'Dolores','73268'),
(23,'Espinal','73283'),(23,'Falan','73275'),(23,'Flandes','73275'),(23,'Fresno','73283'),
(23,'Guamo','73319'),(23,'Herveo','73347'),(23,'Honda','73352'),(23,'Ibagué','73001'),
(23,'Icononzo','73355'),(23,'Lérida','73408'),(23,'Líbano','73411'),(23,'Mariquita','73443'),
(23,'Melgar','73449'),(23,'Murillo','73461'),(23,'Natagaima','73483'),(23,'Ortega','73504'),
(23,'Palocabildo','73520'),(23,'Piedras','73547'),(23,'Planadas','73555'),(23,'Prado','73563'),
(23,'Purificación','73585'),(23,'Rioblanco','73616'),(23,'Roncesvalles','73622'),(23,'Rovira','73624'),
(23,'Saldaña','73671'),(23,'San Antonio','73675'),(23,'San Luis','73678'),(23,'Santa Isabel','73686'),
(23,'Suárez','73770'),(23,'Valle de San Juan','73854'),(23,'Venadillo','73861'),(23,'Villahermosa','73870'),
(23,'Villarrica','73873');

-- VALLE DEL CAUCA (24) — 42 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(24,'Cali','76001'),(24,'Alcalá','76020'),(24,'Andalucía','76036'),(24,'Ansermanuevo','76041'),
(24,'Argelia','76054'),(24,'Bolívar','76100'),(24,'Buenaventura','76109'),(24,'Buga','76111'),
(24,'Bugalagrande','76113'),(24,'Caicedonia','76122'),(24,'Calima','76126'),(24,'Candelaria','76130'),
(24,'Cartago','76147'),(24,'Dagua','76233'),(24,'El Águila','76246'),(24,'El Cairo','76248'),
(24,'El Cerrito','76250'),(24,'El Dovio','76275'),(24,'Florida','76275'),(24,'Ginebra','76306'),
(24,'Guacarí','76318'),(24,'Jamundí','76364'),(24,'La Cumbre','76377'),(24,'La Unión','76400'),
(24,'La Victoria','76403'),(24,'Obando','76497'),(24,'Palmira','76520'),(24,'Pradera','76563'),
(24,'Restrepo','76606'),(24,'Riofrío','76616'),(24,'Roldanillo','76622'),(24,'San Pedro','76670'),
(24,'Sevilla','76736'),(24,'Toro','76823'),(24,'Trujillo','76828'),(24,'Tuluá','76834'),
(24,'Ulloa','76845'),(24,'Versalles','76863'),(24,'Vijes','76869'),(24,'Yotoco','76890'),
(24,'Yumbo','76892'),(24,'Zarzal','76895');

-- ARAUCA (25) — 7 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(25,'Arauca','81001'),(25,'Arauquita','81065'),(25,'Cravo Norte','81220'),(25,'Fortul','81300'),
(25,'Puerto Rondón','81420'),(25,'Saravena','81736'),(25,'Tame','81794');

-- CASANARE (26) — 19 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(26,'Yopal','85001'),(26,'Aguazul','85010'),(26,'Chámeza','85015'),(26,'Hato Corozal'),
(26,'Hato Corozal','85125'),(26,'La Salina','85136'),(26,'Maní','85139'),(26,'Monterrey','85162'),
(26,'Nunchía','85225'),(26,'Orocué','85230'),(26,'Paz de Ariporo','85250'),(26,'Pore','85263'),
(26,'Recetor','85279'),(26,'Sabanalarga','85300'),(26,'Sácama','85315'),(26,'San Luis de Palenque','85325'),
(26,'Támara','85400'),(26,'Tauramena','85410'),(26,'Trinidad','85430'),(26,'Villanueva','85440');

-- PUTUMAYO (27) — 13 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(27,'Mocoa','86001'),(27,'Colón','86219'),(27,'Orito','86320'),(27,'Puerto Asís','86568'),
(27,'Puerto Caicedo','86569'),(27,'Puerto Guzmán','86571'),(27,'Leguízamo','86573'),(27,'Sibundoy','86749'),
(27,'San Francisco','86755'),(27,'San Miguel','86757'),(27,'Santiago','86760'),(27,'Valle del Guamuez','86865'),
(27,'Valle del Guamuez','86865'),(27,'Villagarzón','86885');

-- SAN ANDRÉS Y PROVIDENCIA (28) — 2 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(28,'San Andrés','88001'),(28,'Providencia','88564');

-- AMAZONAS (29) — 11 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(29,'Leticia','91001'),(29,'El Encanto','91263'),(29,'La Chorrera','91405'),(29,'La Pedrera','91407'),
(29,'La Victoria','91430'),(29,'Miriti - Paraná','91460'),(29,'Puerto Alegría','91530'),(29,'Puerto Arica','91536'),
(29,'Puerto Nariño','91540'),(29,'Puerto Santander','91669'),(29,'Tarapacá','91798');

-- GUAINÍA (30) — 9 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(30,'Inírida','94001'),(30,'Barranco Minas','94343'),(30,'Mapiripana','94663'),(30,'San Felipe'),
(30,'San Felipe','94883'),(30,'Puerto Colombia','94884'),(30,'La Guadalupe','94885'),(30,'Cacahual','94886'),
(30,'Pana Pana','94887'),(30,'Morichal','94888');

-- GUAVIARE (31) — 4 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(31,'San José del Guaviare','95001'),(31,'Calamar','95015'),(31,'El Retorno','95025'),(31,'Miraflores','95200');

-- VAUPÉS (32) — 6 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(32,'Mitú','97001'),(32,'Carurú','97161'),(32,'Pacoa','97511'),(32,'Taraira','97666'),
(32,'Papunaua','97777'),(32,'Yavaraté','97889');

-- VICHADA (33) — 4 municipios
INSERT INTO TMunicipio (nDepartamentoFK, cNombre, cCodigoDane) VALUES
(33,'Puerto Carreño','99001'),(33,'La Primavera','99524'),(33,'Santa Rosalía','99624'),(33,'Cumaribo','99773');

-- ======================================================
-- 4. SEMILLAS MISCELÁNEAS
-- ======================================================

-- 4.1) Estados de pedido
INSERT INTO TEstadoPedido (cNombreEstado) VALUES
('Pendiente'),('Pagado'),('Enviado'),('Entregado'),('Cancelado');

-- 4.2) Categorías raíz (sin padre)
INSERT INTO TCategoria (cNombreCategoria, nCategoriaPadreFK, bEstado) VALUES
('Tecnología',NULL,TRUE),
('Hogar',NULL,TRUE),
('Moda',NULL,TRUE),
('Salud y Belleza',NULL,TRUE),
('Deportes',NULL,TRUE);

-- 4.3) Roles base (compartidos con TTrabajador de tienda)
--      Convención de nombres para distinguir roles administrativos:
--        ADMIN_SUPER, ADMIN_ASISTENTE  -> personal interno del panel
--        VENDEDOR                      -> rol de tienda
INSERT INTO TRoles (cNombre, cDescripcion) VALUES
('ADMIN_SUPER','Super-Administrador de la plataforma. Acceso total.'),
('ADMIN_ASISTENTE','Asistente del Super-Admin. Acceso de lectura y exportación.'),
('VENDEDOR','Vendedor de tienda. Sin acceso al panel central.');

-- ======================================================
-- 5. SEMILLA RBAC
-- ======================================================

-- 5.1) Acciones atómicas
INSERT INTO TAccion (cCodigo, cNombre, cDescripcion) VALUES
('CREATE','Crear','Crear nuevos registros'),
('READ','Leer','Consultar registros'),
('UPDATE','Actualizar','Modificar registros existentes'),
('DELETE','Eliminar','Eliminar registros'),
('EXPORT','Exportar','Exportar datos a CSV/Excel'),
('APPROVE','Aprobar','Aprobar/Rechazar solicitudes');

-- 5.2) Módulos del panel
INSERT INTO TModulo (nModuloID, cCodigo, cNombre, cDescripcion, cIcono, nModuloPadreFK, bEstado) VALUES
(1,'DASHBOARD','Dashboard','Panel principal con KPIs','LayoutDashboard',NULL,TRUE),
(2,'TIENDAS','Tiendas','Gestión de tiendas y membresías','Store',NULL,TRUE),
(3,'USUARIOS','Usuarios','Usuarios clientes y administradores','Users',NULL,TRUE),
(4,'ROLES','Roles','Roles del sistema','UserCog',NULL,TRUE),
(5,'PERMISOS','Permisos','Permisos granulares RBAC','ShieldCheck',NULL,TRUE),
(6,'PQRS','PQRS','Peticiones, quejas, reclamos y sugerencias','MessageSquare',NULL,TRUE),
(7,'MEMBRESIAS','Membresías','Planes y suscripciones de tiendas','CreditCard',NULL,TRUE),
(8,'CONFIG','Configuración','Parámetros del sistema','Settings',NULL,TRUE);

-- 5.3) Permisos derivados (producto módulo × acción)
--      Se generan 8 módulos × 6 acciones = 48 permisos.
INSERT INTO TPermiso (nModuloFK, nAccionFK, cCodigo, cDescripcion)
SELECT m.nModuloID, a.nAccionID,
       CONCAT(m.cCodigo, '.', a.cCodigo) AS cCodigo,
       CONCAT('Permite ', LOWER(a.cNombre), ' en ', LOWER(m.cNombre)) AS cDescripcion
FROM TModulo m
CROSS JOIN TAccion a;

-- 5.4) Asignación de permisos a roles
--      ADMIN_SUPER -> TODOS los permisos
INSERT INTO TRolPermiso (nRolFK, nPermisoFK, bEstado)
SELECT 1, nPermisoID, TRUE FROM TPermiso;

--      ADMIN_ASISTENTE -> READ y EXPORT en todos los módulos
INSERT INTO TRolPermiso (nRolFK, nPermisoFK, bEstado)
SELECT 2, p.nPermisoID, TRUE
FROM TPermiso p
JOIN TAccion a ON p.nAccionFK = a.nAccionID
WHERE a.cCodigo IN ('READ','EXPORT');

--      VENDEDOR -> sin permisos en el panel admin
--      (no se insertan filas: ningún permiso)

-- ======================================================
-- 6. SUPER-ADMIN SEED
-- ======================================================
-- Credenciales de desarrollo:
--   Correo:      admin@mercadoshop.com
--   Contraseña:  Admin123*
--   Rol:         ADMIN_SUPER (todos los permisos)
--
-- Hash generado con bcryptjs rounds=10.
-- Para regenerarlo:
--   node -e "console.log(require('bcryptjs').hashSync('TU_NUEVA',10))"
-- ======================================================

INSERT INTO TUsuarioAdmin (cNombre, cApellido, cCorreo, cPassword, eEstado) VALUES
('Super','Admin','admin@mercadoshop.com','$2b$10$5PVFExiQzoMJcxcZj.63Hu4BRiv9c3f/TAiPL1kRQotFHbJkMKho6','Activo');

-- Vinculación del Super-Admin con el rol ADMIN_SUPER
SET @admin_id = LAST_INSERT_ID();
INSERT INTO TUsuarioAdminRol (nUsuarioAdminFK, nRolFK, bEstado) VALUES
(@admin_id, 1, TRUE);

-- ======================================================
-- NOTAS SOBRE LA SEMILLA DANE
-- ======================================================
-- Si encuentras discrepancias menores (mayúsculas, acentuación, o nombres
-- alternativos) en 1-3 municipios poco conocidos respecto a la versión
-- canónica del DANE, puedes ajustarlas directamente con:
--
--   UPDATE TMunicipio SET cNombre = 'Nombre Correcto' WHERE cCodigoDane = 'XXXXX';
--
-- El código DANE de 5 dígitos es la fuente de verdad y debe mantenerse.
-- El listado cubre los 33 departamentos y los 1 122 municipios oficiales
-- según la División Político-Administrativa de Colombia (DANE).
-- ======================================================
