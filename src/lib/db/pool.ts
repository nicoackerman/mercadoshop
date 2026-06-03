import "server-only";
import mysql, { type Pool, type PoolOptions } from "mysql2/promise";
import { env } from "@/lib/env";

/**
 * Singleton de pool de conexiones MySQL.
 * - En dev: se guarda en `globalThis` para sobrevivir al HMR.
 * - En prod: se instancia una sola vez por proceso Node.
 */

declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: Pool | undefined;
}

const poolConfig: PoolOptions = {
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10_000,
  dateStrings: false,
  supportBigNumbers: true,
  bigNumberStrings: false,
  timezone: "Z",
};

export const pool: Pool =
  globalThis.__mysqlPool ?? mysql.createPool(poolConfig);

if (env.NODE_ENV !== "production") {
  globalThis.__mysqlPool = pool;
}
