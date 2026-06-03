import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./pool";

/**
 * Ejecuta una consulta parametrizada.
 * Devuelve `rows` (SELECT) o `ResultSetHeader` (INSERT/UPDATE/DELETE).
 *
 *   const users = await query<UserRow[]>("SELECT * FROM TUsuarioAdmin WHERE cCorreo = ?", [email]);
 */
export async function query<
  T extends RowDataPacket[] | ResultSetHeader = RowDataPacket[],
>(sql: string, params?: ReadonlyArray<unknown>): Promise<T> {
  const [rows] = await pool.execute<T>(sql, params as unknown[]);
  return rows;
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
