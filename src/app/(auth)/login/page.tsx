import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth/session";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage() {
  const session = await getSessionAdmin();
  if (session) redirect("/");

  return <LoginForm />;
}
