import "server-only";
import { z } from "zod";

/**
 * Validación de variables de entorno con zod.
 * Falla en build/start si falta alguna variable crítica o tiene formato inválido.
 */

const envSchema = z.object({
  DB_HOST: z.string().min(1, "DB_HOST es obligatorio"),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().min(1, "DB_USER es obligatorio"),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().min(1, "DB_NAME es obligatorio"),

  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET debe tener al menos 32 caracteres"),
  NEXTAUTH_URL: z.string().url("NEXTAUTH_URL debe ser una URL válida"),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "❌ Variables de entorno inválidas:\n",
    JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)
  );
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
export type Env = z.infer<typeof envSchema>;
