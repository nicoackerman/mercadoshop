#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * check-db.js
 * ------------------------------------------------------------
 * Valida la conexión a MySQL antes de levantar Next.js.
 * Hace `SELECT 1` con reintentos para tolerar:
 *   - Contenedor `db` que arranca en paralelo.
 *   - DB externa en LAN/Internet con latencia variable.
 *
 * Salida:
 *   exit 0  -> conexión exitosa, continuar con `next start`.
 *   exit 1  -> no se pudo conectar, mensaje claro y stop.
 *
 * Variables de entorno esperadas (inyectadas desde docker-compose):
 *   DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
 * Opcionales:
 *   DB_CHECK_TIMEOUT_MS   (default 4000)
 *   DB_CHECK_RETRIES      (default 30)
 *   DB_CHECK_DELAY_MS     (default 2000)
 * ------------------------------------------------------------
 */
const path = require("path");

async function loadMysql() {
  // Usamos SIEMPRE `mysql2/promise` (interfaz async/await).
  // El candidates de paths es para tolerar dev local y el runner de Docker.
  const candidates = [
    path.join(__dirname, "..", "node_modules", "mysql2", "promise.js"),
    path.join(__dirname, "..", "node_modules", "mysql2", "promise"),
    path.join(process.cwd(), "node_modules", "mysql2", "promise.js"),
    path.join(process.cwd(), "node_modules", "mysql2", "promise"),
    "mysql2/promise",
  ];
  let lastErr;
  for (const p of candidates) {
    try {
      return require(p);
    } catch (e) {
      lastErr = e;
    }
  }
  throw new Error(
    `No se pudo cargar mysql2/promise. Último error: ${lastErr && lastErr.message}`
  );
}

async function main() {
  const cfg = {
    host: process.env.DB_HOST || "db",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "mercadoshop",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mercadoshop_db",
    connectTimeout: Number(process.env.DB_CHECK_TIMEOUT_MS || 4000),
  };
  const retries = Number(process.env.DB_CHECK_RETRIES || 30);
  const delay = Number(process.env.DB_CHECK_DELAY_MS || 2000);

  let mysql;
  try {
    mysql = await loadMysql();
  } catch (e) {
    console.error("[check-db] Error cargando mysql2:", e.message);
    process.exit(1);
  }

  console.log(
    `[check-db] Probando conexión a mysql://${cfg.user}@${cfg.host}:${cfg.port}/${cfg.database}`
  );

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mysql.createConnection(cfg);
      const [rows] = await conn.query("SELECT 1 AS ok");
      await conn.end();
      if (rows && rows[0] && rows[0].ok === 1) {
        console.log(`[check-db] ✔ Conexión exitosa (intento ${attempt}/${retries})`);
        process.exit(0);
      }
      throw new Error("SELECT 1 devolvió un resultado inesperado");
    } catch (err) {
      const code = err && err.code ? ` [${err.code}]` : "";
      const msg = err && err.message ? err.message : String(err);
      console.warn(
        `[check-db] intento ${attempt}/${retries} falló${code}: ${msg}`
      );
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  console.error(
    `[check-db] ✘ No se pudo conectar a MySQL tras ${retries} intentos. ` +
      `Revisa DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME y que la DB sea accesible desde este contenedor.`
  );
  process.exit(1);
}

main().catch((e) => {
  console.error("[check-db] Error no controlado:", e);
  process.exit(1);
});
