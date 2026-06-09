import "server-only";
import type { PoolConnection, ResultSetHeader } from "mysql2/promise";
import { pool } from "./pool";

/**
 * Ejecuta una consulta parametrizada.
 * Devuelve `rows` (SELECT) o `ResultSetHeader` (INSERT/UPDATE/DELETE).
 *
 *   const users = await query<UserRow[]>("SELECT * FROM TUsuarioAdmin WHERE cCorreo = ?", [email]);
 *
 * Nota: `T` es el tipo de retorno deseado. La conversión interna evita
 * la fricción de mysql2 con `RowDataPacket.constructor.name`.
 */
export async function query<T = unknown>(
  sql: string,
  params?: ReadonlyArray<unknown>
): Promise<T> {
  const [rows] = await pool.execute(
    sql,
    (params ? [...params] : undefined) as Parameters<typeof pool.execute>[1]
  );
  return rows as T;
}

/**
 * Ejecuta una función dentro de una transacción.
 * Hace commit si todo va bien, rollback si algo lanza.
 *
 *   await transaction(async (conn) => {
 *     await conn.execute("INSERT ...", [...]);
 *     await conn.execute("UPDATE ...", [...]);
 *   });
 */
export async function transaction<T>(
  callback: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => undefined);
    throw err;
  } finally {
    conn.release();
  }
}

/** Cierra el pool (uso en scripts, tests o apagado limpio). */
export async function closePool(): Promise<void> {
  await pool.end();
}
